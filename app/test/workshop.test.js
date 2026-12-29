const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const { workshopStore } = require('../desktop/workshop-store');
const Lesson = require('../../lab/session.cjs');
const pkg = {
  manifest: { id: 'novogodniy-pk', version: '3.1.0' },
  trust: { keyId: 'sample', trusted: true },
};
const data = (coins) =>
  JSON.stringify({
    slots: [{}, {}, {}],
    given: [0, 0, 0],
    delays: [0, 0, 0],
    loot: [],
    queue: [],
    card: [],
    owned: [],
    work: null,
    xp: 0,
    coins,
    total: 0,
    pc: 0,
  });
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'k1-save-'));
test('Разделение слотов, авторов и обновление', () => {
  const dir = temp();
  const a = workshopStore(dir, pkg, 1);
  a.write(data(1));
  assert.equal(workshopStore(dir, pkg, 2).load(), null);
  assert.equal(workshopStore(dir, { ...pkg, trust: { trusted: true, keyId: 'other' } }, 1).load(), null);
  assert.equal(
    workshopStore(dir, { ...pkg, manifest: { ...pkg.manifest, version: '3.2.0' } }, 1).load(),
    data(1),
  );
  assert.throws(() => workshopStore(dir, pkg, '../'));
  assert.throws(() => workshopStore(dir, { ...pkg, trust: { trusted: false } }, 1));
  assert.throws(() => workshopStore(dir, { ...pkg, manifest: { ...pkg.manifest, id: 'other' } }, 1));
  assert.throws(() => a.write('x'.repeat(65537)));
  assert.throws(() => a.write('{}'));
});
test('ENOSPC, битый файл и неизвестная схема сохраняют предыдущую копию', () => {
  const dir = temp(),
    a = workshopStore(dir, pkg, 1);
  a.write(data(1));
  a.write(data(2));
  const full = workshopStore(dir, pkg, 1, {
    ...fs,
    writeFileSync(...args) {
      if (!args[0].includes('.bak')) throw Object.assign(Error('ENOSPC'), { code: 'ENOSPC' });
      fs.writeFileSync(...args);
    },
  });
  assert.throws(() => full.write(data(3)), /ENOSPC/);
  assert.equal(a.load(), data(2));
  const good = fs.readFileSync(a.file + '.bak', 'utf8');
  for (const bad of ['{', good.replace('"schema":1', '"schema":0'), good.replace('coins', 'xxxxx')]) {
    fs.writeFileSync(a.file, bad);
    assert.throws(a.load);
    assert.throws(() => a.write(data(4)));
    assert.equal(fs.readFileSync(a.file + '.bak', 'utf8'), good);
  }
});
test('Занятие, версии, повтор, возврат, срок', () => {
  let time = 0,
    snapshot;
  const create = () =>
    new Lesson(
      snapshot,
      (s) => (snapshot = s),
      () => time,
    );
  const l = create();
  l.tutor('assign', 0, '3.1', true);
  l.ready(2, '3.0', 1);
  l.tutor('start', 1, '3.1', true);
  assert.equal(snapshot.phase, 'waiting');
  l.ready(2, '3.1', 1);
  l.tutor('start', 2, '3.1', false);
  assert.equal(snapshot.phase, 'ready');
  l.tutor('start', 2, '3.1', true);
  l.tutor('start', 2, '3.1', true);
  assert.equal(snapshot.rev, 3);
  assert.equal(create().sync().slot, 2);
  time = 3600001;
  assert.equal(create().sync().phase, 'free');
});
const Robot = require('../../lab/robot.cjs');
test('Нет ответа без второй роли, перебор не меняет план, виден первый неверный шаг', () => {
  const r = new Robot();
  assert(!('route' in r.view(1)));
  assert(!('stop' in r.view(0)));
  const act = (i, op, value) => r.act(i, { round: 1, op, value });
  act(0, 'ready');
  act(0, 'ready');
  assert.equal(r.phase, 'brief');
  act(1, 'ready');
  act(1, 'plan', (r.route[0] === 'В' ? r.keys[1] : r.keys[0]) + 'Л'.repeat(9));
  for (let i = 0; i < 1024; i++) {
    const answer = i.toString(2).padStart(10, '0').replaceAll('0', 'Л').replaceAll('1', 'К');
    assert.notEqual(act(1, 'plan', answer), 'принято');
  }
  act(1, 'confirm');
  assert.equal(r.result, null);
  act(0, 'plan', '1,1');
  act(1, 'confirm');
  act(1, 'confirm');
  assert.equal(r.result, null);
  act(0, 'confirm');
  assert.equal(r.result, 'Отклонение на шаге 1');
});
test('Разовый PIN взрослого не сохраняется открытым текстом', () => {
  const { createPin, accepts } = require('../../lab/pin.cjs');
  assert.equal(createPin('123'), null);
  const pin = createPin('0031');
  assert.equal(accepts(pin, '0032'), false);
  assert.equal(accepts(pin, '0031'), true);
  assert.deepEqual(Object.keys(pin), ['salt', 'digest']);
  const lesson = new Lesson(null, () => {});
  lesson.tutor('assign', 0, '3.1.0', true, pin);
  lesson.tutor('finish', 1);
  assert.equal(lesson.state.pin, null);
});
