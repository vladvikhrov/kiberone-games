'use strict';

(() => {
  const { levels, errors, unlocks } = RAID_DATA;
  const { readField, atStart, simulate } = RAID_LOGIC;
  const view = RAID_VIEW;
  const storageKey = 'kartochnyy-reyd.v1';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const messages = { collect: 'Батарейка у тебя!', rescue: 'Дрон с тобой!', pulse: 'Дрон отключён', gate: 'Заслон открыт' };
  const byId = id => document.getElementById(id);

  function restore() {
    let saved;
    try {
      saved = JSON.parse(sessionStorage.getItem(storageKey));
    } catch {
      // В браузере с отключённым хранилищем игра всё равно запускается.
    }
    const stars = levels.map((level, i) => {
      const count = saved?.stars?.[i];
      const max = 1 + (level.bonus?.stars ?? 0);
      return Number.isInteger(count) && count >= 0 && count <= max ? count : 0;
    });
    const programs = levels.map((level, i) => {
      const cards = saved?.programs?.[i];
      if (!Array.isArray(cards)) return [];
      const remaining = { ...level.hand };
      function take(card) {
        if (typeof card !== 'string' || !Object.hasOwn(remaining, card) || remaining[card] <= 0) return false;
        remaining[card]--;
        return true;
      }
      return cards.flatMap(card => {
        if (typeof card === 'string') return card !== '×' && take(card) ? [card] : [];
        if (!card || !Array.isArray(card.repeat) || !take('×')) return [];
        const children = card.repeat.filter(child => typeof child === 'string' && child !== '×' && Object.hasOwn(RAID_DATA.cards, child));
        return [{ repeat: children.slice(0, 3).filter(take) }];
      });
    });
    const unlocked = Math.min(stars.indexOf(0) < 0 ? levels.length - 1 : stars.indexOf(0), levels.length - 1);
    const level = Number.isInteger(saved?.level) ? Math.max(0, Math.min(saved.level, unlocked)) : 0;
    let screen = 'start';
    if (['dash', 'unlock'].includes(saved?.screen) && stars[level] && unlocks[level]) screen = 'unlock';
    if (saved?.screen === 'summary') screen = stars.at(-1) ? 'summary' : 'level';
    if (saved?.screen === 'level') screen = 'level';
    // Звёзды восстанавливают открытия и в сессиях, сохранённых до появления списка карт.
    const unlockedAbilities = Object.entries(unlocks)
      .filter(([index]) => stars[index] > 0)
      .map(([, data]) => data.card);
    const savedBest = saved?.bestStars;
    const bestStars = Math.max(campaignScore(stars),
      Number.isInteger(savedBest) && savedBest <= RAID_MAX_STARS ? savedBest : 0);
    // Прежний промежуточный итог открывает новый финальный уровень.
    const currentLevel = saved?.screen === 'summary' && !stars.at(-1) ? unlocked : level;
    return { level: currentLevel, stars, programs, unlockedAbilities, screen, bestStars };
  }

  const state = restore();
  let board;
  let insertion = null;
  let phase = 'edit';
  let currentRobot;
  let demoToken = 0;

  const level = () => levels[state.level];
  const program = () => state.programs[state.level];
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  function save() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Если сохранение отключено, продолжает работать состояние в памяти.
    }
  }

  function editProgram(deal = false) {
    const cards = program();
    const insideRepeat = insertion && insertion.parent !== '';
    const canRun = RAID_LOGIC.ready(cards);
    view.program(cards, insertion);
    view.hand(level(), cards, deal, insideRepeat);
    view.phase(phase, canRun);
    if (phase === 'edit') {
      const hint = cards.length === 0 ? 'Нажми на карту в руке' : canRun ? 'Нажми «Пуск»' : errors.empty;
      view.status('edit', hint);
    }
  }

  function resetAttempt(deal = false) {
    phase = 'edit';
    insertion = null;
    currentRobot = atStart(board);
    view.preview([]);
    view.resetField(currentRobot);
    editProgram(deal);
  }

  function openLevel(index) {
    demoToken++;
    state.screen = 'level';
    state.level = index;
    board = readField(level().field);
    view.screen('level');
    view.progress(state);
    view.buildField(level(), board, index);
    resetAttempt(true);
    save();
  }

  function openMilestone() {
    phase = 'edit';
    view.milestone(state);
    playDemo();
    byId('next-chapter').focus({ preventScroll: true, focusVisible: false });
  }

  function openSummary() {
    phase = 'edit';
    state.screen = 'summary';
    view.summary(state);
    save();
    byId('replay-first').focus({ preventScroll: true, focusVisible: false });
  }

  async function run() {
    phase = 'run';
    insertion = null;
    editProgram();
    view.progress(state, true);
    view.status('run', 'Смотри маршрут');

    const outcome = simulate(level(), board, program());
    view.preview(outcome.initialRoute);
    await wait(reduceMotion.matches ? 90 : 680);
    view.preview([]);
    view.status('run', 'Робот в пути');
    for (const frame of outcome.frames) {
      const fault = outcome.error;
      const collision = fault && !fault.end && frame === outcome.frames.at(-1);
      currentRobot = frame.robot;
      view.markCard(frame, collision ? 'is-error' : 'is-running');
      view.field(currentRobot, frame.effect, collision ? fault : null);
      view.animateCommand(frame, collision);
      if (collision) break;
      if (currentRobot.signal) view.sensorStatus(currentRobot.signal);
      else {
        view.status('run', messages[frame.effect?.kind] || RAID_DATA.cards[frame.card].label);
      }
      await wait(reduceMotion.matches ? 120 : currentRobot.signal ? 640 : 505);
    }

    if (outcome.error) {
      phase = 'error';
      view.field(currentRobot, null, outcome.error);
      view.markCard(outcome.error, 'is-error');
      view.phase(phase, true);
      const fault = outcome.error;
      const where = fault.end ? 'Программа закончилась' : 'Карта ' + (fault.index + 1) + ' · ' + RAID_DATA.cards[fault.card].label;
      view.status('error', where + '. ' + errors[fault.kind] + (fault.pass ? ' · Проход ' + fault.pass + '/2' : ''));
      view.progress(state);
      return;
    }

    const lastLevel = state.level === levels.length - 1;
    state.stars[state.level] = Math.max(state.stars[state.level], outcome.stars);
    state.bestStars = Math.max(state.bestStars, campaignScore(state.stars));
    const ability = unlocks[state.level]?.card;
    const opening = ability && !state.unlockedAbilities.includes(ability);
    if (opening) {
      state.unlockedAbilities.push(ability);
      state.screen = 'unlock';
    }
    if (lastLevel) state.screen = 'summary';
    save();
    view.field(currentRobot, null, null, outcome.stars);
    view.markCard(-1);
    view.status('win', level().goal.done, outcome.stars);

    if (lastLevel || opening) {
      await wait(reduceMotion.matches ? 450 : 1080);
      if (lastLevel) openSummary();
      else openMilestone();
      return;
    }
    phase = 'win';
    view.phase(phase, true);
    view.progress(state);
  }

  byId('start').addEventListener('click', () => openLevel(state.level));
  byId('show-results').addEventListener('click', openSummary);
  byId('replay-first').addEventListener('click', () => openLevel(0));

  for (const nav of ['levels', 'summary-levels']) {
    byId(nav).addEventListener('click', event => {
      const tab = event.target.closest('[data-level]');
      if (!tab || phase === 'run') return;
      const index = Number(tab.dataset.level);
      if (index === 0 || state.stars[index - 1] > 0) openLevel(index);
    });
  }

  byId('hand').addEventListener('click', event => {
    const choice = event.target.closest('[data-add]');
    if (!choice || choice.disabled || phase !== 'edit') return;
    const parent = insertion?.parent ?? '';
    const cards = parent === '' ? program() : program()[Number(parent)].repeat;
    const card = choice.dataset.add;
    const index = insertion?.index ?? cards.length;
    if (card === '×') {
      cards.splice(index, 0, { repeat: [] });
      insertion = { parent: String(index), index: 0 };
    } else {
      cards.splice(index, 0, card);
      insertion = parent !== '' && cards.length < 3 ? { parent, index: index + 1 } : null;
    }
    editProgram();
    save();
  });

  byId('program').addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target || phase !== 'edit') return;
    if (target.hasAttribute('data-insert')) {
      const next = { parent: target.dataset.parent, index: Number(target.dataset.insert) };
      insertion = insertion?.parent === next.parent && insertion.index === next.index ? null : next;
      editProgram();
      return;
    }
    const cards = target.dataset.parent === '' ? program() : program()[Number(target.dataset.parent)].repeat;
    if (target.dataset.parent !== '' && cards.length === 1) {
      view.status('edit', 'В повторе нужна одна карта. Чтобы убрать весь повтор, нажми ×2.');
      return;
    }
    cards.splice(Number(target.dataset.remove), 1);
    insertion = null;
    editProgram();
    save();
  });

  RAID_QUEUE.bind({
    program,
    editing: () => phase === 'edit',
    changed(next) {
      insertion = next;
      editProgram();
      save();
    }
  });

  byId('action').addEventListener('click', () => {
    if (phase === 'error') resetAttempt();
    else if (phase === 'win') openLevel(state.level + 1);
    else if (phase === 'edit' && RAID_LOGIC.ready(program())) run();
  });
  byId('retry').addEventListener('click', () => resetAttempt());

  async function playDemo() {
    const token = ++demoToken;
    const data = unlocks[state.level];
    const demoBoard = readField(data.field);
    const result = simulate({ goal: { type: 'exit' } }, demoBoard, data.program);
    const paint = view.demo(data, demoBoard);
    paint(atStart(demoBoard));
    await wait(reduceMotion.matches ? 90 : 580);
    for (const frame of result.frames) {
      if (token !== demoToken || state.screen !== 'unlock') return;
      paint(frame.robot, frame);
      await wait(reduceMotion.matches ? 120 : 650);
    }
  }
  byId('demo-play').addEventListener('click', playDemo);
  byId('next-chapter').addEventListener('click', () => openLevel(state.level + 1));

  view.init();
  if (state.screen === 'level') openLevel(state.level);
  else if (state.screen === 'summary') openSummary();
  else if (state.screen === 'unlock') {
    openMilestone();
    save();
  } else {
    view.screen(state.screen);
    view.progress(state);
  }
})();
