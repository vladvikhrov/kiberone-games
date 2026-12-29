'use strict';
// Стенд работает только через каналы родителя с двумя дочерними процессами.
const { randomInt } = require('node:crypto');
const assert = require('node:assert/strict');
const { fork } = require('node:child_process');
const { once } = require('node:events');
const { createInterface } = require('node:readline/promises');
class Robot {
  constructor() {
    this.round = 0;
    this.next();
  }
  next() {
    this.round++;
    this.route = Array.from({ length: 10 }, () => (randomInt(2) ? 'В' : 'П')).join('');
    this.stop = randomInt(2, 10);
    this.keys = randomInt(2) ? 'ЛК' : 'КЛ';
    this.phase = 'brief';
    this.ready = new Set();
    this.plan = {};
    this.votes = new Set();
    this.result = null;
  }
  role(i) {
    return i === (this.round - 1) % 2 ? 'map' : 'drive';
  }
  view(i) {
    const role = this.role(i);
    return {
      round: this.round,
      role,
      phase: this.phase,
      result: this.result,
      ready: this.ready.has(i),
      submitted: !!this.plan[role],
      confirmed: this.votes.has(i),
      ...(role === 'map' ? { route: this.route } : { keys: this.keys, stop: this.stop }),
    };
  }
  act(i, { round, op, value }) {
    if (round !== this.round) return 'старый раунд';
    const role = this.role(i);
    if (op === 'ready' && this.phase === 'brief') {
      this.ready.add(i);
      if (this.ready.size === 2) this.phase = 'plan';
    } else if (op === 'plan' && this.phase === 'plan') {
      if (this.plan[role]) return this.plan[role] === value ? 'повтор' : 'план уже принят';
      if (typeof value !== 'string' || !(role === 'map' ? /^[0-9],[0-9]$/ : /^[ЛК]{10}$/).test(value))
        return 'проверь формат';
      this.plan[role] = value;
      if (this.plan.map && this.plan.drive) this.phase = 'confirm';
    } else if (op === 'confirm' && this.phase === 'confirm') {
      this.votes.add(i);
      if (this.votes.size === 2) {
        let x = 0,
          y = 0;
        for (let k = 0; k < 10; k++) {
          const up = this.route[k] === 'В';
          if (this.plan.drive[k] !== this.keys[up ? 0 : 1]) {
            this.result = 'Отклонение на шаге ' + (k + 1);
            break;
          }
          if (up) y++;
          else x++;
          if (k + 1 === this.stop && this.plan.map !== [x, y].join(',')) {
            this.result = 'Пропущена станция на шаге ' + (k + 1);
            break;
          }
        }
        this.result ||= 'Доставлено';
        this.phase = 'done';
      }
    } else return 'действие недоступно';
    return 'принято';
  }
}
module.exports = Robot;
if (require.main === module && process.argv[2] === 'client') {
  process.on('message', async ({ op, view, auto, partner }) => {
    const map = view.role === 'map';
    if (op === 'brief') {
      console.log('ПК ' + process.argv[3], map ? 'Картограф' : 'Пилот');
      console.log(
        'Что вижу я — ' +
          (map
            ? 'путь ' + view.route + ' (В вверх, П вправо)'
            : 'вверх ' + view.keys[0] + ', вправо ' + view.keys[1] + ', заряд на шаге ' + view.stop),
      );
      console.log('Что знает напарник — ' + (map ? 'команды и шаг зарядки' : 'безопасный путь'));
      console.log(
        'Что делаю сейчас — ' +
          (map ? 'назови путь, узнай шаг, укажи x,y от 0,0' : 'назови шаг, узнай путь, составь 10 команд'),
      );
    }
    if (op === 'result') {
      console.log('ПК ' + process.argv[3] + ' · ' + view.result);
      return process.send(view.result);
    }
    let value;
    if (auto && op === 'plan') {
      if (map) {
        const steps = view.route.slice(0, partner);
        value = [steps.split('П').length - 1, steps.split('В').length - 1].join(',');
      } else value = Array.from(partner, (c) => view.keys[c === 'В' ? 0 : 1]).join('');
    }
    process.send({ round: view.round, op: op === 'brief' ? 'ready' : op, value });
  });
} else if (require.main === module)
  demo().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
async function demo() {
  const auto = !process.argv.includes('--manual');
  const rl = auto ? null : createInterface({ input: process.stdin, output: process.stdout });
  const robot = new Robot();
  const spawn = (i) => fork(__filename, ['client', String(i + 1)]);
  const clients = [spawn(0), spawn(1)];
  async function ask(i, op) {
    const view = robot.view(i);
    // В автопрогоне имитируем устное сообщение второго ребёнка.
    const partner = auto && op === 'plan' ? robot.view(1 - i).route || robot.view(1 - i).stop : undefined;
    const answer = once(clients[i], 'message');
    clients[i].send({ op, view, auto, partner });
    const [cmd] = await answer;
    if (!auto && op !== 'result') {
      if (op === 'plan')
        cmd.value = (
          await rl.question('ПК ' + (i + 1) + ' · ' + (view.role === 'map' ? 'x,y' : '10 букв Л/К') + ' > ')
        )
          .trim()
          .toUpperCase();
      else
        while (
          (
            await rl.question(
              'ПК ' + (i + 1) + (op === 'brief' ? ' · Роль понятна?' : ' · Подтверждаешь план?') + ' (да) ',
            )
          ).trim() !== 'да'
        ) {}
    }
    return cmd;
  }
  try {
    for (let n = 1; n <= 2; n++) {
      console.log('Раунд', n);
      assert.equal(robot.act(0, { round: n, op: 'plan', value: '0,1' }), 'действие недоступно');
      for (const i of [0, 1]) robot.act(i, await ask(i, 'brief'));
      for (const i of [0, 1]) {
        let cmd;
        do {
          cmd = await ask(i, 'plan');
        } while (robot.act(i, cmd) === 'проверь формат');
        console.log('ПК', i + 1, cmd.value);
        if (i === 0) {
          assert.equal(robot.act(i, cmd), 'повтор');
          clients[i].kill();
          await once(clients[i], 'exit');
          clients[i] = spawn(i);
          assert(robot.view(i).submitted);
          console.log('ПК 1 вернулся, план сохранён');
        }
      }
      for (const i of [0, 1]) robot.act(i, await ask(i, 'confirm'));
      assert.equal(await ask(0, 'result'), await ask(1, 'result'));
      if (auto) assert.equal(robot.result, 'Доставлено');
      if (n === 1) {
        if (rl) await rl.question('Смена ролей. Нажмите Enter для инструкций.');
        robot.next();
        assert.equal(robot.act(0, { round: 1, op: 'confirm' }), 'старый раунд');
      }
    }
  } finally {
    rl?.close();
    clients.forEach((c) => c.kill());
  }
}
