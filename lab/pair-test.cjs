const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { setTimeout: delay } = require('node:timers/promises');
const serve = require('./pair.cjs');
async function main() {
  const servers = serve();
  await Promise.all(servers.map((s) => once(s, 'listening')));
  const clients = [];
  function connect(i) {
    const p = spawn(process.execPath, [__dirname + '/pair.cjs', servers[i].address().port]);
    clients[i] = p;
    p.out = '';
    p.stdout.setEncoding('utf8');
    p.stdout.on('data', (chunk) => (p.out += chunk));
    p.stderr.pipe(process.stderr);
  }
  const send = (i, text) => clients[i].stdin.write(text + '\n');
  async function wait(i, text) {
    for (let j = 0; j < 150; j++) {
      if (clients[i].out.includes(text)) return;
      await delay(30);
    }
    throw Error(text + ' / ' + clients[i].out.slice(-500));
  }
  try {
    connect(0);
    connect(1);
    for (let n = 0; n < 2; n++) {
      const m = n,
        d = 1 - n;
      await wait(m, 'Картограф');
      await wait(d, 'Пилот');
      assert(!clients[m].out.includes('заряд на шаге'));
      assert(!clients[d].out.includes('В вверх'));
      const route = clients[m].out.match(/путь ([ВП]{10})/)[1];
      const [, up, right, stop] = clients[d].out.match(/вверх (.), вправо (.), заряд на шаге (\d+)/);
      send(0, 'готов');
      send(1, 'готов');
      await wait(m, 'Введи координаты');
      const x = route.slice(0, +stop).split('П').length - 1;
      send(m, x + ',' + (stop - x));
      await wait(m, 'Мой ответ');
      clients[m].kill();
      await wait(d, 'Вернуться можно');
      connect(m);
      await wait(m, 'Мой ответ');
      send(d, [...route].map((c) => (c === 'В' ? up : right)).join(''));
      await wait(0, 'Введи «пуск»');
      await wait(1, 'Введи «пуск»');
      send(m, 'пуск');
      send(d, 'пуск');
      await wait(0, 'Доставлено');
      await wait(1, 'Доставлено');
      console.log('Раунд', n + 1, '· разделение ролей, обрыв, возврат, доставка OK');
      if (n === 0) {
        clients.forEach((p) => (p.out = ''));
        send(0, 'смена');
        await wait(0, 'Ждём напарника');
        assert(!clients[0].out.includes('Раунд 2'));
        clients.forEach((p) => (p.out = ''));
        send(1, 'смена');
      }
    }
  } finally {
    clients.forEach((p) => p.kill());
    servers.forEach((s) => s.close());
  }
}
main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
