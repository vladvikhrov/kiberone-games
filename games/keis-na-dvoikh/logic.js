(function (root) {
  'use strict';

  const VERSION = 2;
  const MAX_SECONDS = 300;
  const ranks = {
    novice: { name: 'Новичок', icon: '▮', seconds: 300, rules: ['match'] },
    pro: { name: 'Про', icon: '▮▮', seconds: 240, rules: ['interference'] },
    hacker: { name: 'Хакер', icon: '▮▮▮', seconds: 180, rules: ['repeat', 'skip'] },
  };
  const colors = ['blue', 'orange', 'purple'];
  const shapes = ['round', 'square'];
  const signalNames = {
    interference: 'Зигзаг, помеха',
    repeat: 'Двойная рамка',
    dark: 'Тёмная лампа',
  };
  const commands = {
    key: { name: 'Ключ', icon: '⚿' },
    moon: { name: 'Луна', icon: '☾' },
    gear: { name: 'Шестерня', icon: '⚙' },
    clear: { name: 'Убрать', icon: '✕' },
    skip: { name: 'Пропуск', icon: '↦' },
  };
  const basicCommands = ['key', 'moon', 'gear'];
  const rules = {
    match: { lengths: [3, 4], fallback: [0, 2, 1] },
    interference: { lengths: [4], signal: 'interference', action: 'clear', fallback: [0, 'interference', 1, 2] },
    repeat: { lengths: [5], signal: 'repeat', fallback: [0, 'repeat', 1, 2, 0] },
    skip: { lengths: [5], signal: 'dark', action: 'skip', fallback: [0, 'dark', 1, 2, 0] },
  };
  const fingerprintIcons = ['◆', '▲', '●', '✚', '★', '■', '☾', '♥', '✿', '☀'];
  const isCode = (code) => typeof code === 'string' && /^\d{4}$/.test(code);
  const isCaseNumber = (number) => Number.isInteger(number) && number >= 1 && number <= 6;

  function hash(string) {
    let value = 2166136261;
    for (const character of string) {
      value = Math.imul(value ^ character.charCodeAt(0), 16777619);
    }
    return value >>> 0;
  }

  function createRng(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function shuffle(items, random) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function basicSignals(rule, palette, forms) {
    const [first, second] = forms;
    return rule === 'interference'
      ? [palette[0] + '-' + first, palette[0] + '-' + second, palette[1] + '-' + first]
      : palette.map((color) => color + '-round');
  }

  function solve({ rule, legend, signals }) {
    const profile = rules[rule];
    if (!Array.isArray(signals) || !profile?.lengths?.includes(signals.length) ||
        !Array.isArray(legend) || legend.length !== basicCommands.length) return null;
    const mapping = new Map(legend.map(({ signal, action }) => [signal, action]));
    const actions = new Set(mapping.values());
    if (mapping.size !== basicCommands.length || !basicCommands.every((action) => actions.has(action))) return null;
    const usedColors = new Set();
    const usedShapes = new Set();
    for (const signal of mapping.keys()) {
      if (typeof signal !== 'string' || !signals.includes(signal)) return null;
      const [color, shape] = signal.split('-');
      if (!colors.includes(color) || !shapes.includes(shape) || signal !== color + '-' + shape) return null;
      usedColors.add(color);
      usedShapes.add(shape);
    }
    if (rule === 'interference' ? usedColors.size !== 2 || usedShapes.size !== 2
      : usedColors.size !== 3 || !usedShapes.has('round') || usedShapes.size !== 1) return null;
    if (profile.signal && signals.filter((signal) => signal === profile.signal).length !== 1) return null;

    const answer = [];
    for (const signal of signals) {
      if (mapping.has(signal)) {
        answer.push({ signal, action: mapping.get(signal) });
      } else if (!profile.signal || signal !== profile.signal) {
        return null;
      } else if (signal === 'repeat') {
        const from = answer.length - 1;
        const previous = answer[from];
        if (!mapping.has(previous?.signal)) return null;
        answer.push({ signal, action: previous.action, from });
      } else {
        answer.push({ signal, action: profile.action });
      }
    }
    return answer;
  }

  function scenario(code, card, caseNumber) {
    if (!isCode(code) || !isCaseNumber(caseNumber) || !ranks[card?.level]?.rules?.includes(card.rule)) {
      throw new Error('Неверное дело или код');
    }
    const scope = [VERSION, card.level, caseNumber].join('|');
    const random = createRng(hash([scope, code].join('|')));
    // Номер и ранг различают дела. Внутри дела 73 взаимно просто с 10 000.
    const mark = String((73 * Number(code) + hash(scope)) % 10000).padStart(4, '0');
    const fingerprint = [ranks[card.level].icon + ' ' + caseNumber, ...[...mark].map((digit) => fingerprintIcons[Number(digit)])];

    function build(template, palette, forms, actions) {
      if (!Array.isArray(template) || !template.every((item) =>
        item === 0 || item === 1 || item === 2 || (rules[card.rule].signal && item === rules[card.rule].signal))) return null;
      const symbols = basicSignals(card.rule, palette, forms);
      const legend = symbols.map((signal, index) => ({ signal, action: actions[index] }));
      const signals = template.map((symbol) => Number.isInteger(symbol) ? symbols[symbol] : symbol);
      const candidate = { rule: card.rule, legend, signals };
      const answer = solve(candidate);
      return answer && { ...candidate, answer, fingerprint };
    }

    const templates = Array.isArray(card.templates) ? card.templates : [];
    for (const template of shuffle(templates, random)) {
      const candidate = build(template, shuffle(colors, random), shuffle(shapes, random), shuffle(basicCommands, random));
      if (candidate) return candidate;
    }

    const fallback = build(rules[card.rule].fallback, colors, shapes, basicCommands);
    if (fallback) return fallback;
    throw new Error('Проверьте запасной шаблон дела ' + card.id);
  }

  function award(seconds, errors, hints) {
    const stars = seconds > 0 ? 1 + Number(errors <= 1) + Number(hints === 0) : 1;
    return { stars, seconds };
  }

  function checkDigit(payload, code, caseNumber) {
    const weights = [1, 3, 7, 9];
    const sum = (digits) => [...digits].reduce((total, digit, index) => total + Number(digit) * weights[index], 0);
    return (sum(payload) + sum(code) + VERSION + caseNumber) % 10;
  }

  function isResult(result, card) {
    return Number.isInteger(result?.stars) && result.stars >= 1 && result.stars <= 3 &&
      Number.isInteger(result.seconds) && result.seconds >= 0 && result.seconds <= ranks[card?.level]?.seconds &&
      (result.seconds > 0 || result.stars === 1);
  }

  function encodeResult(result, code, card, caseNumber) {
    if (!isResult(result, card) || !isCode(code) || !isCaseNumber(caseNumber)) return null;
    const value = (result.stars - 1) * MAX_SECONDS + result.seconds;
    const payload = String(value).padStart(3, '0');
    return payload + checkDigit(payload, code, caseNumber);
  }

  function decodeResult(receipt, code, card, caseNumber) {
    if (!isCode(receipt) || !isCode(code) || !isCaseNumber(caseNumber)) return null;
    const payload = receipt.slice(0, 3);
    if (checkDigit(payload, code, caseNumber) !== Number(receipt[3])) return null;
    const value = Number(payload);
    const result = value === 0
      ? { stars: 1, seconds: 0 }
      : { stars: Math.ceil(value / MAX_SECONDS), seconds: (value - 1) % MAX_SECONDS + 1 };
    return isResult(result, card) ? result : null;
  }

  const logic = { VERSION, ranks, rules, signalNames, basicCommands, commands, isCode, solve, scenario, award, encodeResult, decodeResult };
  if (typeof module === 'object' && module.exports) module.exports = logic;
  else root.CaseLogic = logic;
})(globalThis);
