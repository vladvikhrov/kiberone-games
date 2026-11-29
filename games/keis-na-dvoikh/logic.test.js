'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const cards = require('./levels');
const L = require('./logic');

const codeOf = (value) => String(value).padStart(4, '0');
const changeDigit = (code, index, digit) => code.slice(0, index) + digit + code.slice(index + 1);
const mark = (scenario) => scenario.fingerprint.join('|');

function checkSolution(scenario) {
  const { legend, signals, answer } = scenario;
  const ordinary = new Map(legend.map(({ signal, action }) => [signal, action]));
  assert.equal(answer.length, signals.length);
  signals.forEach((signal, index) => {
    const step = answer[index];
    assert.equal(step.signal, signal);
    if (signal === 'repeat') {
      assert.equal(step.from, index - 1);
      assert.ok(ordinary.has(signals[step.from]));
      assert.equal(step.action, ordinary.get(signals[step.from]));
    } else {
      assert.equal(step.action, ordinary.get(signal) || { interference: 'clear', dark: 'skip' }[signal]);
    }
  });
}

test('all 60,000 routes are deterministic, solvable and have distinct fingerprints', (t) => {
  assert.deepEqual(cards.map(({ level }) => level), ['novice', 'novice', 'pro', 'pro', 'hacker', 'hacker']);
  assert.equal(new Set(cards.map(({ id }) => id)).size, cards.length);
  t.mock.method(Math, 'random', () => { throw new Error('Scenario used local randomness'); });
  const marks = new Set();
  for (const [index, card] of cards.entries()) {
    const sequences = new Set();
    for (let value = 0; value < 10000; value++) {
      const code = codeOf(value);
      const scenario = L.scenario(code, card, index + 1);
      assert.deepEqual(scenario, L.scenario(code, card, index + 1));
      checkSolution(scenario);
      const fingerprint = mark(scenario);
      assert.ok(!marks.has(fingerprint), `duplicate fingerprint for ${code}, case ${index + 1}`);
      marks.add(fingerprint);
      sequences.add(scenario.signals.join('|'));
    }
    assert.ok(sequences.size > 1);
  }
  assert.equal(marks.size, 60000);
  assert.notEqual(mark(L.scenario('0000', cards[0], 1)), mark(L.scenario('0000', cards[2], 1)));
  for (const code of ['000', '10000', 'x001', 42]) {
    assert.throws(() => L.scenario(code, cards[0], 1));
  }
});

test('every authored template resolves without fallback, in its declared order', () => {
  for (const [index, card] of cards.entries()) {
    for (const template of card.templates) {
      const scenario = L.scenario('0042', { ...card, templates: [template] }, index + 1);
      assert.deepEqual(scenario.signals, template.map((value) => scenario.legend[value]?.signal ?? value));
      assert.deepEqual(L.solve(scenario), scenario.answer);
      checkSolution(scenario);
    }
  }
});

test('an invalid variant is replaced by another authored variant or a checked fallback', () => {
  for (const [index, card] of cards.entries()) {
    const valid = card.templates[1];
    const malformed = ['repeat', 7, 0, 0];
    for (const templates of [[malformed, valid], [valid, malformed]]) {
      const selected = L.scenario('1234', { ...card, templates }, index + 1);
      assert.deepEqual(selected.signals, valid.map((value) => selected.legend[value]?.signal ?? value));
    }
    const fallback = L.scenario('1234', { ...card, templates: [malformed] }, index + 1);
    assert.deepEqual(L.solve(fallback), fallback.answer);
    checkSolution(fallback);
    assert.equal(mark(fallback), mark(L.scenario('1234', card, index + 1)));
  }
});

test('solver rejects unsupported signals, ambiguous rules and repeats without a source', () => {
  const novice = L.scenario('0042', cards[0], 1);
  const pro = L.scenario('0042', cards[2], 3);
  const repeat = L.scenario('0042', cards[4], 5);
  const skip = L.scenario('0042', cards[5], 6);
  assert.equal(L.solve({ ...novice, legend: novice.legend.map((entry) => ({ ...entry, action: 'key' })) }), null);
  assert.equal(L.solve({ ...pro, signals: pro.signals.map((signal) => signal === 'interference' ? 'dark' : signal) }), null);
  assert.equal(L.solve({ ...pro, rule: 'skip' }), null);
  assert.equal(L.solve({ ...repeat, signals: ['repeat', ...repeat.signals.filter((signal) => signal !== 'repeat')] }), null);
  assert.equal(L.solve({ ...skip, signals: ['dark', ...skip.signals] }), null);
});

test('awards retain the error and hint thresholds, with one star after time runs out', () => {
  assert.deepEqual(L.award(30, 0, 0), { stars: 3, seconds: 30 });
  assert.deepEqual(L.award(1, 1, 0), { stars: 3, seconds: 1 });
  assert.deepEqual(L.award(29, 2, 0), { stars: 2, seconds: 29 });
  assert.deepEqual(L.award(240, 1, 1), { stars: 2, seconds: 240 });
  assert.deepEqual(L.award(180, 2, 1), { stars: 1, seconds: 180 });
  assert.deepEqual(L.award(0, 0, 0), { stars: 1, seconds: 0 });
});

test('score codes round-trip every valid result for each case and catch single-digit errors', () => {
  const code = '0042';
  for (const [index, card] of cards.entries()) {
    const max = L.ranks[card.level].seconds;
    const caseNumber = index + 1;
    for (let stars = 1; stars <= 3; stars++) {
      for (let seconds = stars === 1 ? 0 : 1; seconds <= max; seconds++) {
        const result = { stars, seconds };
        const receipt = L.encodeResult(result, code, card, caseNumber);
        assert.match(receipt, /^\d{4}$/);
        assert.deepEqual(L.decodeResult(receipt, code, card, caseNumber), result);
        for (let position = 0; position < 4; position++) {
          for (const digit of '0123456789') {
            if (digit !== receipt[position]) assert.equal(L.decodeResult(changeDigit(receipt, position, digit), code, card, caseNumber), null);
            if (digit !== code[position]) assert.equal(L.decodeResult(receipt, changeDigit(code, position, digit), card, caseNumber), null);
          }
        }
        for (const [otherIndex, otherCard] of cards.entries()) {
          if (otherIndex !== index) assert.equal(L.decodeResult(receipt, code, otherCard, otherIndex + 1), null);
        }
      }
    }
    for (const invalid of [{ stars: 2, seconds: 0 }, { stars: 3, seconds: max + 1 }, { stars: 4, seconds: 1 }]) {
      assert.equal(L.encodeResult(invalid, code, card, caseNumber), null);
    }
  }
});
