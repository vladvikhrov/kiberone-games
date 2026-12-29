'use strict';
const { app, BrowserWindow } = require('electron');
const path = require('node:path'),
  fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const sandbox = require('../app/desktop/sandbox');
const { workshopStore } = require('../app/desktop/workshop-store');
const { writeAtomic } = require('../app/desktop/tutor/fsutil');
const { createPin, accepts } = require('./pin.cjs');
let nextAttempt = 0;
const Lesson = require('./session.cjs');
const test = process.argv.includes('--test');
const root = test ? process.env.K1_TEST : path.join(app.getPath('appData'), 'K1-Lab');
if (test && !fs.existsSync(path.join(root, 'lab-only'))) throw Error('Нужен тестовый каталог');
fs.mkdirSync(root, { recursive: true, mode: 0o700 });
app.setPath('userData', root);
if (!app.requestSingleInstanceLock()) app.exit(0);
sandbox.registerSchemes();
sandbox.hardenApp();
const file = path.join(root, 'lesson.json');
const session = new Lesson(fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : null, (s) =>
  writeAtomic(file, JSON.stringify(s)),
);
let pkg,
  teacher,
  pupil,
  game,
  busy = false,
  active;
const labels = ['▲ Ракета', '● Планета', '◆ Кристалл'];
const store = (n) => workshopStore(root, pkg, n);
const live = (w) => !!w && !w.isDestroyed();
function focus(w) {
  if (!live(w)) return;
  if (w.isMinimized()) w.restore();
  w.show();
  w.focus();
}
function update() {
  const s = session.state;
  const slots = labels.map((label, i) => {
    try {
      return { label, occupied: !!store(i + 1).load() };
    } catch {
      return { label, error: true };
    }
  });
  for (const w of [teacher, pupil])
    if (live(w))
      w.webContents.send('state', {
        rev: s.rev,
        phase: s.phase,
        teacherOnline: live(teacher),
        tutor: w === teacher,
        slots,
        game: live(game) || busy,
        online: live(pupil),
        version: s.phase === 'free' ? pkg.manifest.version : s.version,
        mismatch: s.phase !== 'free' && s.version !== pkg.manifest.version,
        failed: !!active?.failed,
      });
}
async function panel(tutor) {
  const w = new BrowserWindow({
    width: 840,
    height: 680,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'bridge.js'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      devTools: false,
    },
  });
  if (tutor) teacher = w;
  else pupil = w;
  w.setMenu(null);
  w.webContents.on('will-navigate', (e) => e.preventDefault());
  const page = path.join(__dirname, 'ui.html');
  w.webContents.ipc.handle('lab', async (e, action, rev, slot) => {
    if (e.senderFrame !== w.webContents.mainFrame || e.senderFrame.url !== pathToFileURL(page).href) return;
    return handle(tutor, action, rev, slot);
  });
  w.once('closed', () => {
    if (!tutor && live(game) && !active?.failed) game.destroy();
    if (tutor) lostAt = Date.now();
    update();
  });
  await w.loadFile(page);
  update();
}
async function launch(n, lesson) {
  if (busy) return;
  if (live(game)) return focus(game);
  busy = true;
  try {
    let target = pkg;
    if (n) {
      const disk = store(n);
      disk.load();
      active = { store: disk, slot: labels[n - 1], lesson, onStatus: update };
    } else {
      const { readPackage, sha256 } = require('../app/shared/package-format');
      const mail = path.join(__dirname, '../kibgames/kiberpochta-1.0.0.kibgames');
      if (
        sha256(fs.readFileSync(mail)) !==
        'sha256:eefa323e9df4fd6d47b6b0a5c4638eea36d5873db8ff6cb899f85b024ea6cdba'
      )
        throw Error('Киберпочта');
      target = await readPackage(mail);
    }
    const opened = await sandbox.openGame(target, { fullscreen: false, workshop: active });
    game = opened.window;
    game.once('closed', () => {
      active = null;
      game = null;
      update();
      focus(pupil);
    });
    await opened.loaded;
  } catch (err) {
    if (live(game)) game.destroy();
    active = null;
    throw err;
  } finally {
    busy = false;
    update();
  }
}
async function handle(tutor, action, rev, slot) {
  const s = session.state,
    version = pkg.manifest.version;
  if (action === 'hello') {
    update();
    return;
  }
  if (busy || s.rev !== rev) return;
  if (!tutor && ['finish', 'start', 'assign', 'connect', 'free'].includes(action))
    return 'Только для тьютора';
  if (tutor && ['connect', 'free', 'return'].includes(action) && !live(pupil)) await panel(false);
  if (action === 'return') {
    if (live(game)) focus(game);
    else if (s.phase === 'playing' && s.version === version) await launch(s.slot, true);
    else focus(pupil);
  } else if (tutor) {
    if (action === 'free' && s.phase === 'free') focus(pupil);
    if (action === 'assign' && live(game)) return;
    if (action === 'finish' && active?.failed)
      return 'Не удалось сохранить. Освободите место и повторите запись в игре.';
    let pin;
    if (action === 'assign' && s.phase === 'free') {
      pin = createPin(slot);
      if (!pin) return 'Придумайте PIN из 4–8 цифр.';
    }
    if (action === 'finish' && s.phase !== 'free' && s.pin) {
      if (Date.now() < nextAttempt) return 'Подождите три секунды перед повтором.';
      if (!accepts(s.pin, slot)) {
        nextAttempt = Date.now() + 3000;
        return 'PIN не подошёл.';
      }
    }
    const next = session.tutor(action, rev, version, live(pupil), pin);
    if (action === 'start' && next.phase === 'playing') await launch(next.slot, true);
    if (action === 'finish' && s.phase !== 'free' && next.phase === 'free' && live(game)) game.destroy();
  } else if (!live(game)) {
    if (action === 'choose' && [1, 2, 3].includes(slot)) {
      store(slot).load();
      if (s.phase === 'free') await launch(slot, false);
      else session.ready(slot, version, rev);
    } else if (action === 'mail' && s.phase === 'free') await launch(null, false);
  }
  update();
}
let lostAt;
app.on('second-instance', () => {
  if (!live(teacher) && pkg) panel(true);
  else focus(teacher);
});
app
  .whenReady()
  .then(async () => {
    pkg = await require('./package.cjs')(root);
    session.sync();
    await panel(true);
    await panel(false);
    focus(teacher);
    setInterval(() => {
      const before = session.state;
      if (!live(teacher) && Date.now() - lostAt > 120000 && before.phase !== 'free')
        session.tutor('finish', before.rev);
      if (session.sync() !== before) {
        if (active?.lesson && !active.failed && live(game)) game.destroy();
        update();
      }
    }, 1000).unref();
    if (test)
      await require('./smoke.cjs')({
        app,
        root,
        teacher,
        get pupil() {
          return pupil;
        },
        get game() {
          return game;
        },
        store,
        session,
        update,
      });
  })
  .catch((e) => {
    console.error(e);
    app.exit(1);
  });
app.on('window-all-closed', () => app.quit());
