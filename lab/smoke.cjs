const assert = require('node:assert/strict');
const { setTimeout: delay } = require('node:timers/promises');
const { once } = require('node:events');
const fs = require('node:fs');
module.exports = async (ctx) => {
  const { teacher, app, session, store } = ctx;
  const js = (w, code) => w.webContents.executeJavaScript(code);
  async function until(fn) {
    for (let i = 0; i < 200; i++) {
      if (await fn()) return;
      await delay(50);
    }
    throw Error(String(fn));
  }
  const click = async (w, label) => {
    const expr =
      '[...document.querySelectorAll("button")].find(b=>!b.disabled&&b.innerText.includes(' +
      JSON.stringify(label) +
      '))';
    await until(() => js(w, '!!' + expr));
    await js(w, expr + '.click()');
  };
  const shot = async (w,name) => {
    await js(w,'new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');
    fs.writeFileSync(
      __dirname + '/../docs/img/' + name + '.png',
      (await w.webContents.capturePage()).toPNG(),
    );
  }
  if (process.argv.includes('--resume')) {
    assert.equal(session.state.phase, 'playing');
    await until(() => js(ctx.pupil, '!!document.querySelector("button")'));
    await shot(ctx.pupil, 'resume');
    await click(ctx.pupil, 'Продолжить');
  } else {
    await until(() => js(teacher, '!!document.querySelector("button")'));
    await shot(teacher, 'teacher-start');
    await click(teacher, 'Занятие');
    await click(teacher, 'Мастерская');
    await js(teacher, 'document.querySelector("#adult").value="4716";true');
    await click(teacher, 'Назначить');
    await until(() => session.state.phase === 'waiting');
    assert.equal(await js(ctx.pupil, 'panel.send("finish",current.rev,"4716")'), 'Только для тьютора');
    assert(await js(ctx.pupil, '!("pin" in current)'));
    await click(ctx.pupil, 'Ракета');
    await until(() => session.state.phase === 'ready');
    await until(() => js(teacher, 'document.body.innerText.includes("Готов")'));
    await js(
      teacher,
      'new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))',
    );
    await shot(teacher, 'ready');
    await click(teacher, 'Начать');
  }
  await until(
    () => ctx.game && !ctx.game.webContents.isLoading() && js(ctx.game, '!!document.querySelector("#disk")'),
  );
  let game = ctx.game;
  assert(
    await js(game, 'typeof require==="undefined" && typeof window.panel?.send==="undefined" && !!workshop'),
  );
  if (!process.argv.includes('--resume')) {
    await until(() => js(game, '!!document.querySelector("[data-action=start-0]")'));
    await js(
      game,
      'document.querySelector("[data-action=start-0]").click();supply(s.work.stock[0].id);choose(0);place(0);true',
    );
    assert.equal(JSON.parse(store(1).load()).work.index, 1);
    assert.equal(store(2).load(), null);
    assert(await js(game, '!document.querySelector("[data-action=leave]")'));
    assert(await js(game, 'savePanel();const safe=!document.querySelector("#save-input");closePanel();safe'));
    const original = fs.writeFileSync;
    try {
      fs.writeFileSync = (file, ...args) => {
        if (String(file).startsWith(store(1).file)) throw Error('ENOSPC');
        return original(file, ...args);
      };
      assert(
        await js(game, 's.coins++;save();document.querySelector("#disk").textContent.includes("Не удалось")'),
      );
      assert.equal(JSON.parse(store(1).load()).coins, 0);
    } finally {
      fs.writeFileSync = original;
    }
    assert(await js(game, 'save();document.querySelector("#disk").textContent.includes("Сохранено")'));
    const loaded = once(game.webContents, 'did-finish-load');
    game.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'F5' });
    await loaded;
    assert.equal(await js(game, 's.work.index'), 1);
    const { dialog } = require('electron');
    const ask = dialog.showMessageBox;
    let questions = 0,
      answer;
    try {
      dialog.showMessageBox = (_win, settings) => {
        assert.equal(settings.defaultId, 0);
        questions++;
        return new Promise((resolve) => {
          answer = resolve;
        });
      };
      game.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Escape' });
      game.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Escape' });
      await until(() => questions > 0);
      await js(game, 'true');
      assert.equal(questions, 1);
      answer({ response: 0 });
      assert.equal(await js(game, 's.work.index'), 1);
    } finally {
      dialog.showMessageBox = ask;
    }
    const rev = session.state.rev;
    await js(teacher, 'panel.send("start",current.rev-1)');
    assert.equal(ctx.game, game);
    assert.equal(session.state.rev, rev);
    game.minimize();
    await until(() => game.isMinimized());
    await click(teacher, 'Вернуть к игре');
    await until(() => !game.isMinimized());
    await shot(game, 'saved');
    await shot(teacher, 'live');
    ctx.pupil.destroy();
    await until(() => !ctx.game);
    await click(teacher, 'Открыть окно');
    await until(() => ctx.pupil && !ctx.pupil.isDestroyed());
    await click(ctx.pupil, 'Продолжить');
    await until(
      () =>
        ctx.game &&
        !ctx.game.webContents.isLoading() &&
        js(ctx.game, 'typeof s!=="undefined"&&s.work?.index===1'),
    );
    console.log('OK: IPC, start, build, F5, reconnect');
  } else {
    assert.equal(await js(game, 's.work.index'), 1);
    assert(await js(game, '!!unpackCode(studioCode(s))'));
    await js(teacher, 'window.confirm=()=>true;true');
    await js(teacher, 'document.querySelector("#adult").value="4716";true');
    await click(teacher, 'Завершить');
    await until(() => session.state.phase === 'free' && !ctx.game);
    await click(ctx.pupil, 'Ракета');
    await until(
      () =>
        ctx.game &&
        !ctx.game.webContents.isLoading() &&
        js(ctx.game, 'typeof s!=="undefined"&&s.work?.index===1'),
    );
    ctx.game.close();
    await until(() => !ctx.game);
    await click(ctx.pupil, 'Киберпочта');
    await until(
      () => ctx.game && !ctx.game.webContents.isLoading() && js(ctx.game, 'location.host==="kiberpochta"'),
    );
    assert(await js(ctx.game, 'typeof workshop==="undefined"'));
    console.log('OK: restart, transfer, finish, free continue', store(1).file);
  }
  app.exit(0);
};
