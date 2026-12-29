const { app, BrowserWindow } = require('electron');
const { registerSchemes, hardenApp } = require('../app/desktop/sandbox');
const { createSchoolKey } = require('../app/desktop/tutor/school-key');
const { createLibrary } = require('../app/desktop/tutor/library');
const { verifyCatalog } = require('../app/shared/catalog');
const { openVitrina } = require('../app/desktop/vitrina');
const { setTimeout: delay } = require('node:timers/promises');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const root = fs.mkdtempSync(path.join(require('os').tmpdir(), 'k1-legacy-'));
app.setPath('userData', root);
registerSchemes();
hardenApp();
app
  .whenReady()
  .then(async () => {
    const key = createSchoolKey(root);
    const password = require('node:crypto').randomUUID();
    await key.create({ name: 'Тест', password, again: password });
    const lib = createLibrary(root, { key, appVersion: '1.2.0' });
    const analysis = await lib.inspect(path.resolve(__dirname, '../kibgames/novogodniy-pk-3.0.0.kibgames'));
    await lib.publish(analysis.token, { confirmUnknown: true, trustName: 'Проба' });
    await lib.setLesson(analysis.id, true);
    const catalog = verifyCatalog(fs.readFileSync(lib.catalogPath), { schoolKey: key.publicKey() });
    const game = catalog.games[0];
    assert(game.lesson && game.prefetch);
    const catalogDir = fs.mkdtempSync(path.join(root, 'cache-'));
    const bytes = lib.readBlob(game.sha256);
    assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'), game.sha256);
    fs.writeFileSync(path.join(catalogDir, 'sample.kibgames'), bytes);
    const v = await openVitrina({
      catalogDir,
      dataDir: catalogDir,
      appVersion: '1.2.0',
      trustedKeys: lib.trustedKeys(),
    });
    const js = (code) => v.window.webContents.executeJavaScript(code);
    async function until(fn) {
      for (let i = 0; i < 200; i++) {
        if (await fn()) return;
        await delay(60);
      }
      throw Error(String(fn));
    }
    await until(() => js('!!document.querySelector(".card")'));
    await js('document.querySelector(".card").click()');
    await until(() => js('[...document.querySelectorAll("button")].some(b=>b.innerText.trim()==="Играть")'));
    await js('[...document.querySelectorAll("button")].find(b=>b.innerText.trim()==="Играть").click()');
    let w;
    await until(() => {
      w = BrowserWindow.getAllWindows().find((w) => w.webContents.getURL().startsWith('kibgame:'));
      return w && !w.webContents.isLoading();
    });
    assert(
      await w.webContents.executeJavaScript(
        'typeof workshop==="undefined" && !!document.querySelector("#stage")',
      ),
    );
    w.close();
    await until(() => w.isDestroyed() && v.window.isFocused());
    console.log('OK: publish -> verify -> copy -> vitrina -> play -> close');
    app.exit(0);
  })
  .catch((e) => {
    console.error(e);
    app.exit(1);
  });
