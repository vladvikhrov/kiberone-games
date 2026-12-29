'use strict';
const { app, dialog, BrowserWindow } = require('electron');
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os');
const assert = require('node:assert/strict');
const { setTimeout: delay } = require('node:timers/promises');
const { openVitrina } = require('../app/desktop/vitrina');
const { registerSchemes, hardenApp, lockDefaultSession } = require('../app/desktop/sandbox');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'k1-market-'));
app.setPath('userData', root);
registerSchemes();
hardenApp();
const img = path.join(__dirname, '../docs/img');
fs.mkdirSync(img, { recursive: true });
async function until(f) {
  for (let i = 0; i < 200; i++) {
    if (await f()) return;
    await delay(50);
  }
  throw Error(String(f));
}
app
  .whenReady()
  .then(async () => {
    await lockDefaultSession();
    const opts = {
      show: false,
      dataDir: root,
      catalogDir: path.join(root, 'games'),
      starterDir: path.resolve(__dirname, '../kibgames'),
      appVersion: '1.3.0',
    };
    const view = await openVitrina(opts);
    const w = view.window;
    w.webContents.setBackgroundThrottling(false);
    const js = (expr) => w.webContents.executeJavaScript(expr);
    const shot = async (name) => {
      await js(
        'document.fonts.ready.then(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))',
      );
      fs.writeFileSync(path.join(img, name + '.png'), (await w.webContents.capturePage()).toPNG());
    };
    await until(() => js('document.querySelectorAll(".card").length===12'));
    await js('document.getElementById("splash")?.remove()');
    for (const width of [1366, 1024]) {
      w.setContentSize(width, 768);
      console.log('size', w.getContentSize(), await js('innerWidth'));
      await until(() => js('innerWidth===' + width));
      assert(
        await js('document.body.scrollWidth<=innerWidth && document.body.innerText.includes("кибероны")'),
      );
      await until(() => js('[...document.images].every(i=>i.complete && i.naturalWidth>0)'));
      await delay(350);
      await shot('market-' + width);
    }
    for (const [i, g] of ['all', 'junior', 'middle', 'senior'].entries()) {
      await js('document.querySelectorAll("#filters button")[' + i + '].click()');
      assert.deepEqual(
        await js('[...document.querySelectorAll(".card")].map(c=>c.dataset.id)'),
        view
          .getCatalog()
          .games.filter((x) => !i || x.groups.includes(g))
          .map((x) => x.id),
      );
    }
    await js('document.querySelector("#filters button").click();document.querySelector("#best").click()');
    assert(await js('document.querySelector("#rank-note").innerText.includes("Пока нет")'));
    const other = await openVitrina({ ...opts, show: false, schoolError: 'bad' });
    assert.equal(other.getCatalog().games.length, 0);
    other.window.destroy();
    const answer = dialog.showMessageBox;
    let slot = 3;
    dialog.showMessageBox = async (_, opts) => {
      assert(opts.buttons[0].includes('Новая игра'));
      return { response: slot };
    };
    const play = () => js('k1.launch("novogodniy-pk","default")');
    assert.equal((await play()).reason, 'cancelled');
    slot = 0;
    assert((await play()).ok);
    dialog.showMessageBox = answer;
    const game = BrowserWindow.getAllWindows().find((x) => x !== w);
    assert(
      await game.webContents.executeJavaScript(
        '!!window.workshop && document.querySelector("#disk").textContent.includes("Сохранено")',
      ),
    );
    game.destroy();
    const rated = fs.mkdtempSync(path.join(os.tmpdir(), 'k1-rank-'));
    fs.writeFileSync(
      path.join(rated, 'ratings.json'),
      JSON.stringify({
        format: 1,
        games: { kiberpochta: { default: { 5: 6 } }, 'novogodniy-pk': { default: { 4: 7 } } },
      }),
    );
    const v = await openVitrina({ ...opts, dataDir: rated });
    const page = (expr) => v.window.webContents.executeJavaScript(expr);
    await until(() => page('document.querySelectorAll(".card").length===12'));
    assert.deepEqual(
      await page(
        'document.querySelector("#best").click();[...document.querySelectorAll(".card")].slice(0,2).map(c=>c.dataset.id)',
      ),
      ['kiberpochta', 'novogodniy-pk'],
    );
    console.log('OK: 12 игр, 4 группы, рейтинг, метка, отмена, слот и сохранение');
    app.exit(0);
  })
  .catch((err) => {
    console.error(err);
    app.exit(1);
  });
