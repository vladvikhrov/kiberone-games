'use strict';
/* Песочница игр. Игра считается недоверенной: она может быть написана кем угодно.
   Защита многослойная, чтобы ошибка в одном слое не открывала дорогу наружу:
   системная песочница Chromium, отдельная сессия в памяти, сетевой фильтр, нерабочий прокси,
   запрет DNS, CSP, запрет переходов и всех разрешений. */
const { app, BrowserWindow, dialog, protocol, session } = require('electron');
const { MIME, PackageError, extensionOf, gameModes } = require('../shared/package-format');

const SCHEME = 'kibgame';

const CSP = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' data: blob:",
  "connect-src 'self'",
  "form-action 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join('; ');

/* Вызывать до готовности приложения, один раз. extra: схемы окон другой программы, собранной из того же кода. */
function registerSchemes(extra = []) {
  protocol.registerSchemesAsPrivileged([
    // stream: без него Chromium не грузит звук и видео из схемы вовсе (замер М3, redteam/big-game.js)
    { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
    // Окно витрины: только страница и картинки, fetch ему не нужен
    { scheme: 'kibapp', privileges: { standard: true, secure: true } },
    ...extra.map((scheme) => ({ scheme, privileges: { standard: true, secure: true } })),
  ]);
}

/* Настройки всего приложения. Вызывать до готовности приложения. */
function hardenApp() {
  app.enableSandbox();
  const switches = {
    'host-resolver-rules': 'MAP * ~NOTFOUND', // ни одного DNS-запроса
    'force-webrtc-ip-handling-policy': 'disable_non_proxied_udp',
    'no-pings': true,
    'disable-background-networking': true,
    'disable-component-update': true,
    'disable-domain-reliability': true,
    'disable-sync': true,
  };
  for (const [name, value] of Object.entries(switches)) {
    if (value === true) app.commandLine.appendSwitch(name);
    else app.commandLine.appendSwitch(name, value);
  }
  // Запасной слой для любого содержимого, в том числе созданного не через openGame
  app.on('web-contents-created', (_event, contents) => {
    contents.setWindowOpenHandler(() => ({ action: 'deny' }));
    contents.on('will-attach-webview', (event) => event.preventDefault());
  });
}

const isOwnUrl = (url, id) => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === `${SCHEME}:` && parsed.host === id;
  } catch { return false; }
};

/* Сессия одна на игру и автора, а окно могут открыть снова: журнал меняем, обработчики ставим один раз. */
const sessionLogs = new WeakMap();
const runningGames = new Map(); // id игры -> окно

async function lockSession(ses, id, log) {
  const known = sessionLogs.has(ses);
  sessionLogs.set(ses, log);
  if (known) return;
  log = (kind, detail) => sessionLogs.get(ses)(kind, detail);
  ses.setSpellCheckerEnabled(false); // проверка орфографии скачивает словари из интернета
  ses.setPermissionRequestHandler((_c, permission, callback) => { log('permission', permission); callback(false); });
  ses.setPermissionCheckHandler(() => false);
  ses.setDevicePermissionHandler(() => false);
  ses.on('will-download', (event, item) => { log('download', item.getFilename()); event.preventDefault(); });
  ses.webRequest.onBeforeRequest((details, callback) => {
    const { url } = details;
    const allowed = isOwnUrl(url, id) || url.startsWith('data:') || url.startsWith('blob:');
    if (!allowed) log('network', url.slice(0, 200));
    callback({ cancel: !allowed });
  });
  // Прокси никуда не ведёт: то, что обойдёт фильтр (например WebRTC), тоже не выйдет наружу
  await ses.setProxy({ mode: 'fixed_servers', proxyRules: 'http://127.0.0.1:9', proxyBypassRules: '<-loopback>' });
}

const RANGE = /^bytes=(\d{1,15})-(\d{0,15})$/;

/* Ответ на Range из копии в памяти (М3): без него длинный звук и видео не перематываются. Один диапазон, как у сервера тьютора. */
function rangeResponse(data, range, headers) {
  const size = data.length;
  const m = RANGE.exec(range);
  const start = m ? Number(m[1]) : NaN;
  const end = m ? (m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1)) : NaN;
  if (!m || start >= size || end < start) return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${size}` } });
  return new Response(data.subarray(start, end + 1), {
    status: 206, headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
  });
}

/* Файлы отдаются только из проверенной копии в памяти, диск здесь не участвует вообще. */
function serveGame(ses, pkg) {
  const { id } = pkg.manifest;
  if (ses.protocol.isProtocolHandled(SCHEME)) ses.protocol.unhandle(SCHEME);
  ses.protocol.handle(SCHEME, (request) => {
    const headers = { 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' };
    const notFound = () => new Response('Not found', { status: 404, headers });
    if (request.method !== 'GET' || !isOwnUrl(request.url, id)) return notFound();
    let name;
    try { name = `game/${decodeURIComponent(new URL(request.url).pathname.slice(1))}`; } catch { return notFound(); }
    const data = pkg.files.get(name);
    if (!data || !pkg.manifest.files[name]) return notFound();
    const fileHeaders = { ...headers, 'Content-Type': MIME[extensionOf(name)], 'Accept-Ranges': 'bytes' };
    const range = request.headers.get('range');
    if (range) return rangeResponse(data, range, fileHeaders);
    return new Response(data, { status: 200, headers: { ...fileHeaders, 'Content-Length': String(data.length) } });
  });
}

function guardWindow(win, id, log, workshop) {
  let asking = false;
  const contents = win.webContents;
  const stay = (event, url) => {
    if (!isOwnUrl(url, id)) { log('navigation', String(url).slice(0, 200)); event.preventDefault(); }
  };
  contents.on('will-navigate', (event) => stay(event, event.url));
  contents.on('will-frame-navigate', (event) => stay(event, event.url));
  contents.on('will-redirect', (event) => stay(event, event.url));
  contents.setWindowOpenHandler(({ url }) => { log('window', String(url).slice(0, 200)); return { action: 'deny' }; });
  contents.setWebRTCIPHandlingPolicy('disable_non_proxied_udp');
  // Игра не может отказаться закрываться через beforeunload: окно на весь экран заблокировало бы ноутбук
  contents.on('will-prevent-unload', (event) => event.preventDefault());

  contents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const reload = input.key === 'F5' || ((input.control || input.meta) && input.key.toLowerCase() === 'r');
    if (reload) {
      event.preventDefault();
      if (!workshop?.failed) contents.reload();
      else if (!asking) {
        asking = true;
        dialog.showMessageBox(win, {
          message: 'Не удалось сохранить. Перезагрузить и потерять последний шаг?',
          buttons: ['Продолжить игру', 'Перезагрузить'], cancelId: 0, defaultId: 0,
        }).then(({ response }) => {
          asking = false;
          if (response === 1 && !win.isDestroyed()) contents.reload();
        });
      }
      return;
    }
    if (input.key === 'Escape') {
      event.preventDefault();
      if (asking || input.isAutoRepeat) return;
      asking = true;
      dialog.showMessageBox(win, {
        type: 'question', buttons: ['Продолжить игру', 'Выйти'], defaultId: 0, cancelId: 0,
        title: 'Выход из игры', message: workshop ? (workshop.failed ? 'Не удалось сохранить. Выйти без последнего шага?' : 'Закрыть игру? Последняя запись останется на ноутбуке.') : 'Выйти из игры? Прогресс будет потерян.',
      }).then(({ response }) => { asking = false; if (response === 1 && !win.isDestroyed()) win.destroy(); }); // destroy сработает и у зависшей игры
    }
  });
}

/* Открывает проверенный пакет (результат readPackage). Возвращает окно и обещание загрузки.
   mode: id режима из манифеста, по умолчанию первый. Значение ?mode= собирается только из id манифеста (ADR-0002, 3.6). */
async function openGame(pkg, { show = true, fullscreen = true, onEvent = () => {}, mode, workshop } = {}) {
  const { id, title } = pkg.manifest;
  if (workshop && (!pkg.trust.trusted || !workshop.store.belongsTo(pkg))) {
    throw new PackageError('Слот принадлежит другой игре');
  }
  const log = (kind, detail) => onEvent({ kind, detail });
  const modes = gameModes(pkg.manifest);
  const chosen = mode === undefined ? modes[0] : modes.find((m) => m.id === mode);
  if (!chosen) throw new PackageError('В игре нет такого режима');

  // Одновременно работает одна копия: файл с тем же id не может подменить запущенную игру
  const running = runningGames.get(id);
  if (running && !running.isDestroyed()) {
    log('already-open', id);
    if (running.isMinimized()) running.restore();
    if (running.isVisible()) running.focus();
    return { window: running, url: running.webContents.getURL(), loaded: Promise.resolve(), alreadyOpen: true };
  }

  // Без префикса persist: сессия живёт только в памяти. Автор входит в имя, чтобы чужая игра с тем же id не видела данных
  const ses = session.fromPartition(`kibgame-${id}-${pkg.trust.keyId}`);
  await lockSession(ses, id, log);
  serveGame(ses, pkg);

  const win = new BrowserWindow({
    show, fullscreen, title, backgroundColor: '#2B4C7E', autoHideMenuBar: true,
    width: 1920, height: 1080,
    webPreferences: {
      session: ses,
      ...(workshop ? {preload: require.resolve('./workshop-preload')} : {}),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      nodeIntegrationInWorker: false,
      nodeIntegrationInSubFrames: false,
      webSecurity: true,
      allowRunningInsecureContent: false,
      webviewTag: false,
      spellcheck: false,
      navigateOnDragDrop: false,
      devTools: false,
      safeDialogs: true,
    },
  });
  win.setMenu(null);
  guardWindow(win, id, log, workshop);
  if (workshop) {
    const contents = win.webContents;
    const allowed = e => e.sender === contents && e.senderFrame === contents.mainFrame &&
      isOwnUrl(e.senderFrame.url,id);
    contents.ipc.on('workshop.read', e => {
      let result = null;
      if (allowed(e)) {
        try { result = {text: workshop.store.load(), lesson: workshop.lesson, slot: workshop.slot}; } catch {}
      }
      e.returnValue = result;
    });
    contents.ipc.on('workshop.write', (e,text) => {
      let ok = false;
      if (allowed(e)) {
        try { workshop.store.write(text); ok = true; } catch {}
        const wasFailed = workshop.failed;
        workshop.failed = !ok;
        if (!!wasFailed !== workshop.failed) workshop.onStatus?.();
      }
      e.returnValue = ok;
    });
  }
  runningGames.set(id, win);
  win.on('closed', () => { if (runningGames.get(id) === win) runningGames.delete(id); });
  // Упавшая игра оставила бы пустое окно на весь экран
  win.webContents.on('render-process-gone', (_e, details) => {
    log('crash', details.reason);
    if (!win.isDestroyed()) win.destroy();
    if (show) {
      dialog.showMessageBox({
        type: 'error', title: 'Игра завершилась с ошибкой', message: `Игру «${title}» пришлось закрыть. Запустите её снова.`, buttons: ['Закрыть'], noLink: true,
      }).catch(() => {});
    }
  });

  const query = pkg.manifest.modes ? `?mode=${encodeURIComponent(chosen.id)}` : '';
  const url = `${SCHEME}://${id}/${chosen.entry.replace(/^game\//, '').split('/').map(encodeURIComponent).join('/')}${query}`;
  return { window: win, url, loaded: win.loadURL(url) };
}

/* Закрывает сеть и разрешения и у сессии по умолчанию, в которой игр нет. */
async function lockDefaultSession() {
  await lockSession(session.defaultSession, '', () => {});
}

module.exports = { SCHEME, CSP, registerSchemes, hardenApp, openGame, lockDefaultSession, isOwnUrl, rangeResponse };
