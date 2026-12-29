const { app } = require('electron');
const { registerSchemes, hardenApp, openGame } = require('../app/desktop/sandbox');
const { readPackage } = require('../app/shared/package-format');
const fs = require('fs'),
  path = require('path'),
  assert = require('assert/strict');
const dir = process.env.K1_TEST;
assert(dir && fs.existsSync(dir + '/lab-only'));
app.setPath('userData', dir);
registerSchemes();
hardenApp();
app.on('window-all-closed', () => {});
app
  .whenReady()
  .then(async () => {
    const file = process.argv[2];
    const pkg = await readPackage(file);
    console.log(pkg.manifest.version);
    const launch = async () => {
      console.log('open');
      const game = await openGame(pkg, { fullscreen: false });
      console.log('loading');
      await game.loaded;
      console.log('loaded');
      return game.window;
    };
    let w = await launch();
    const js = (code) => w.webContents.executeJavaScript(code);
    if (pkg.manifest.version === '3.0.0') {
      const state = () => js('!!s.work');
      console.log('on launch', await state());
      await js(
        `new Promise(resolve=>{const t=setInterval(()=>{let b=document.querySelector('[data-action="start-0"]');if(b){clearInterval(t);b.click();resolve(true)}},100)})`,
      );
      assert(await state());
      const ready = require('events').once(w.webContents, 'did-finish-load');
      w.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'F5' });
      await ready;
      console.log('F5', await state());
      assert(await state());
      w.destroy();
      w = await launch();
      console.log('reopen window', await state());
      assert(!(await state()));
      await js('s.work=order(s,0);save()');
    } else console.log('body', (await js('document.body.innerText')).slice(0, 90));
    app.exit(0);
  })
  .catch((e) => {
    console.error(e);
    app.exit(1);
  });
