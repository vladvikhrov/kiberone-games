'use strict';
// Только loopback. Каждому месту соответствует свой временный порт.
const net = require('node:net');
const readline = require('node:readline');
const Robot = require('./robot.cjs');
const host = '127.0.0.1';
function describe(v) {
  const map = v.role === 'map';
  const intro = [
    'Раунд ' + v.round + ' · ' + (map ? 'Картограф' : 'Пилот'),
    'Что вижу я — ' +
      (map
        ? 'путь ' + v.route + ' (В вверх, П вправо)'
        : 'вверх ' + v.keys[0] + ', вправо ' + v.keys[1] + ', заряд на шаге ' + v.stop),
    'Что знает напарник — ' + (map ? 'команды и шаг зарядки' : 'безопасный путь'),
    'Что делаю сейчас — ' +
      (map
        ? 'назови путь и спроси шаг зарядки. Считай от 0,0.'
        : 'скажи шаг зарядки и узнай путь. Закодируй маршрут.'),
  ];
  let prompt = 'Ждём напарника.';
  if (v.phase === 'brief' && !v.ready) prompt = 'Введи «готов», когда понял роль.';
  if (v.phase === 'plan' && !v.submitted)
    prompt = map
      ? 'Введи координаты зарядки x,y. Вправо растёт x, вверх растёт y.'
      : 'Введи программу из 10 букв Л и К.';
  if (v.phase === 'confirm' && !v.confirmed) prompt = 'Введи «пуск», если согласен с планом.';
  if (v.phase === 'done')
    prompt =
      v.result +
      (v.round === 1 && !v.agreed
        ? ' · Введи «смена», чтобы сменить роли.'
        : v.round === 1
          ? ' · Ждём напарника.'
          : ' · Конец игры.');
  if (v.choice) intro.push('Мой ответ — ' + v.choice);
  if (!v.connected) intro.push('Нет связи с напарником. Вернуться можно той же командой.');
  return [...intro, prompt].join('\n');
}
function serve() {
  const game = new Robot(),
    sockets = [null, null],
    agreed = new Set();
  function update() {
    sockets.forEach((s, i) => {
      if (!s) return;
      const v = game.view(i);
      const data = { ...v, agreed: agreed.has(i), choice: game.plan[v.role], connected: !!sockets[1 - i] };
      s.write(JSON.stringify(data) + '\n');
    });
  }
  const servers = [0, 1].map((i) =>
    net
      .createServer((s) => {
        if (sockets[i]) {
          s.end();
          return;
        }
        sockets[i] = s;
        s.on('error', () => s.destroy());
        s.on('close', () => {
          sockets[i] = null;
          update();
        });
        s.setEncoding('utf8');
        let buffer = '';
        s.on('data', (chunk) => {
          buffer += chunk;
          if (buffer.length > 2048) return s.destroy();
          while (buffer.includes('\n')) {
            const stop = buffer.indexOf('\n');
            const line = buffer.slice(0, stop);
            buffer = buffer.slice(stop + 1);
            let cmd;
            try {
              cmd = JSON.parse(line);
            } catch {
              return s.destroy();
            }
            if (!cmd || typeof cmd !== 'object') return s.destroy();
            if (game.phase === 'done' && game.round === 1 && cmd.round === 1 && cmd.op === 'next') {
              agreed.add(i);
              if (agreed.size === 2) {
                game.next();
                agreed.clear();
              }
            } else game.act(i, cmd);
            update();
          }
        });
        update();
      })
      .listen(0, host, () =>
        console.log('ПК ' + (i + 1) + ' → node lab/pair.cjs ' + servers[i].address().port),
      ),
  );
  return servers;
}
function play(port) {
  const s = net.connect({ host, port });
  const terminal = readline.createInterface({ input: process.stdin });
  let v;
  readline.createInterface({ input: s }).on('line', (line) => {
    v = JSON.parse(line);
    console.log('\n' + describe(v));
    if (v.phase === 'done' && v.round === 2) s.end();
  });
  terminal.on('line', (input) => {
    if (!v) return;
    const word = input.trim().toLowerCase();
    const op = word === 'готов' ? 'ready' : word === 'пуск' ? 'confirm' : word === 'смена' ? 'next' : 'plan';
    s.write(JSON.stringify({ round: v.round, op, value: word.toUpperCase() }) + '\n');
  });
  s.on('error', () => console.error('Связь прервана. Проверь команду и повтори вход.'));
  s.on('close', () => {
    terminal.close();
    process.stdin.pause();
  });
}
if (require.main === module) {
  if (process.argv[2]) play(Number(process.argv[2]));
  else serve();
}
module.exports = serve;
