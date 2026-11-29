(function () {
  'use strict';

  const L = window.CaseLogic;
  const cards = window.CaseLevels;
  const audio = window.CaseAudio;
  const app = document.querySelector('#app');
  const status = document.querySelector('#status');
  const sound = document.querySelector('#sound');
  const storageKey = 'keis-na-dvoikh-v' + L.VERSION;
  const roles = { book: 'Теоретик', case: 'Шифровальщик' };
  const colors = { blue: 'Синяя, точки', orange: 'Оранжевая, полосы', purple: 'Фиолетовая, волны' };
  const button = (action, label, style = '', extra = '') =>
    `<button type="button" data-action="${action}" class="${style}" ${extra}>${label}</button>`;

  function fresh(audible = true) {
    return { phase: 'start', code: '', digits: '', initialRole: '', index: 0, audible, results: {} };
  }

  function load() {
    try { return JSON.parse(sessionStorage.getItem(storageKey)) || fresh(); }
    catch { return fresh(); }
  }

  let state = load();
  let caseData;
  let scenarioKey;

  function save() {
    try { sessionStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { /* Игровое состояние остаётся в памяти вкладки. */ }
  }

  const card = () => cards[state.index];
  const roleAt = (index) => index % 2 === 0 ? state.initialRole : state.initialRole === 'book' ? 'case' : 'book';
  const number = (index) => `${index + 1}/${cards.length}`;
  const time = (seconds) => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  const remaining = () => Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));

  function data() {
    const key = state.code + '/' + state.index;
    if (key !== scenarioKey) {
      caseData = L.scenario(state.code, card(), state.index + 1);
      scenarioKey = key;
    }
    return caseData;
  }

  function lamp(id, current = false, done = false) {
    const [color, shape] = id.split('-');
    const label = L.signalNames[id] || `${colors[color]}, ${shape === 'square' ? 'квадрат' : 'круг'}`;
    const symbol = { interference: 'ϟ', repeat: '↶', dark: '—' }[id] || '';
    return `<span class="lamp ${color} ${shape || ''} ${current ? 'current' : ''} ${done ? 'done' : ''}"
      data-signal="${id}" role="img" aria-label="${label}"><i aria-hidden="true">${symbol}</i></span>`;
  }

  function command(id, labeled = false) {
    const item = L.commands[id];
    return `<span class="command-icon" aria-hidden="true">${item.icon}</span>${labeled ? item.name : ''}`;
  }

  const arrow = '<span aria-hidden="true">→</span>';

  function readout(digits, label, style = '') {
    return `<div class="readout ${style}" aria-label="${label}">${[0, 1, 2, 3].map((index) =>
      `<span>${digits[index] ?? '·'}</span>`).join('')}</div>`;
  }

  function keypad(label) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    return `${readout(state.digits, label)}
      <div class="keypad">${keys.map((key) => button('digit:' + key, key)).join('')}
        ${button('erase', '⌫', '', 'aria-label="Стереть"')}
        ${button('digit:0', '0')}
        ${button('accept', '✓', 'primary', `aria-label="Готово" ${state.digits.length !== 4 ? 'disabled' : ''}`)}
      </div><p class="message" role="status">${state.codeError ? 'Код не подошёл. Сверьте цифры и дело.' : ''}</p>`;
  }

  function radio(content, style = '') {
    return `<section class="radio ${style}"><div class="speaker" aria-hidden="true"></div>${content}</section>`;
  }

  function illustration() {
    return `<span class="instrument ${card().picture}" aria-hidden="true"><i></i><b></b></span>`;
  }

  function marks() {
    return `<div class="fingerprint" aria-label="Отпечаток дела">${data().fingerprint.map((symbol, index) =>
      `<span${index === 0 ? ' class="rank-icon"' : ''}>${symbol}</span>`).join('')}</div>`;
  }

  function setup() {
    if (state.phase === 'start') {
      return radio(`<h1>Кейс на двоих</h1><p>Позови напарника</p>
        <div class="actions">${button('create', 'Создать код', 'primary')}${button('join', 'Ввести код')}</div>`);
    }
    if (state.phase === 'join') {
      return radio(`<h1>Введи код пары</h1>${keypad('Цифры кода')}${button('reset', 'Назад', 'quiet')}`);
    }
    const first = state.index === 0;
    const roleSelection = Object.entries(roles).map(([role, label]) =>
      button('role:' + role, label, '', `aria-pressed="${state.initialRole === role}"`)).join('');
    return radio(`<h1>${first ? 'Выберите разные роли' : 'Смените роли'}</h1>
      ${first ? readout(state.code, 'Код пары') : illustration()}
      ${first ? `<div class="actions">${roleSelection}</div>` : `<p>${card().title} · ${roles[roleAt(state.index)]}</p>`}
      ${marks()}<p>Сверьте значки. Начните вместе.</p>
      <div class="actions">
        ${first ? button('reset', 'Сменить код', 'quiet') : ''}
        ${button('start', 'Начать', 'primary', state.initialRole ? '' : 'disabled')}
      </div>`);
  }

  function ruleDiagram(entry, reveal) {
    if (entry.signal === 'repeat') {
      const sample = command('key');
      return `<span class="repeat-pair">${sample}${lamp('repeat')}</span>${arrow}${reveal ? sample : '<b>?</b>'}`;
    }
    return lamp(entry.signal) + arrow + (reveal ? command(entry.action) : '<b>?</b>');
  }

  function book() {
    const { legend } = data();
    const condition = L.rules[card().rule];
    const pages = condition.signal ? [...legend, condition] : legend;
    const entry = pages[state.page];
    return `<section class="book"><div class="book-rule">
      <h1>Книга сигналов</h1>
      <div class="rule-pairs">${pages.map((page, index) => {
        const isCondition = index === legend.length;
        const description = isCondition ? card().ruleText : `${page.signal.split('-').map((part) =>
          colors[part] || (part === 'square' ? 'квадрат' : 'круг')).join(', ')} — ${L.commands[page.action].name}`;
        return button('page:' + index, ruleDiagram(page, true), 'rule-pair',
          `aria-label="${description}" aria-pressed="${state.page === index}"`);
      }).join('')}</div>
      </div>
      <div class="book-demo">
        <div class="device-title">${illustration()}<h2>${card().title}</h2></div>
        <p>${entry === condition ? card().ruleText : card().tell}</p>
        <div class="demo-figure">${ruleDiagram(entry, state.revealed)}</div>
        <div class="actions">
          ${button('show', state.revealed ? 'Ещё раз' : 'Показать', 'quiet')}
          ${button('reported', 'Кейс открыт', 'primary')}
        </div>
      </div></section>`;
  }

  function device() {
    const { signals, answer } = data();
    const condition = L.rules[card().rule];
    const actions = condition.action ? [...L.basicCommands, condition.action] : L.basicCommands;
    const current = answer[state.step];
    const expired = remaining() === 0;
    const help = expired || state.showHelp;
    const special = current.signal === condition.signal;
    const tip = special ? card().ruleHint : card().hint;
    const mistake = special ? card().ruleMistake : card().mistake;
    return `<section class="device ${card().picture}">
      <div class="handle" aria-hidden="true"></div>
      <div class="device-panel">
        <div class="device-title">${illustration()}<h1>${card().title}</h1></div>
        <p>${card().ask}</p>
        <div class="signal-rail">${signals.map((id, index) =>
          `<div class="signal">${lamp(id, index === state.step, index < state.step)}
          <span class="slot ${help && current.from === index ? 'source' : ''}" aria-label="${index < state.step
            ? L.commands[answer[index].action].name : 'Пусто'}">${index < state.step ? command(answer[index].action) : '·'}</span>
          </div>`).join('')}</div>
        <div class="commands">${actions.map((id) =>
          button('command:' + id, command(id, true), help && current.action === id ? 'suggested' : '')).join('')}</div>
        <div class="feedback"><div class="message" role="status">
          ${help ? `<div class="help-step">${lamp(current.signal)}${arrow}${command(current.action, true)}</div>
            <div class="help-tip">${expired ? '<b>Режим помощи</b>' : ''}<span>${tip}</span></div>`
            : state.mistake ? mistake : ''}</div>${expired ? '' : button('hint', 'Покажи шаг', 'quiet')}</div>
      </div></section>`;
  }

  function resultText(result) {
    return result
      ? `<strong aria-label="${result.stars} зв.">${'★'.repeat(result.stars)}${'☆'.repeat(3 - result.stars)}</strong>
        <span>${time(result.seconds)}${result.seconds >= 30 ? ' <b class="speed">Быстро</b>' : ''}</span>`
      : '<span>Ждём очки</span>';
  }

  function review() {
    const own = state.results[card().id];
    const sameLevel = cards[state.index + 1]?.level === card().level;
    return radio(`<div class="seal open" aria-hidden="true">✓</div>${illustration()}
      <h1>${card().reward}</h1>
      ${own ? `<div class="result-line">${resultText(own)}</div>` : ''}
      <p>Сверьте номер дела</p>${button('next', sameLevel ? 'Сменить роли' : 'Печать уровня', 'primary')}`);
  }

  function roundScores() {
    const level = state.scoreLevel;
    const rank = L.ranks[level];
    const entries = cards.map((item, index) => ({ item, index })).filter(({ item }) => item.level === level);
    const own = entries.find(({ index }) => roleAt(index) === 'case');
    const partner = entries.find(({ index }) => roleAt(index) === 'book');
    const receipt = L.encodeResult(state.results[own.item.id], state.code, own.item, own.index + 1);
    const received = state.results[partner.item.id];
    const stars = entries.reduce((sum, { item }) => sum + (state.results[item.id]?.stars ?? 0), 0);
    const last = state.index === cards.length - 1;
    return radio(`<div class="score-heading"><h1>Печать уровня</h1>
      <div class="seal" data-level="${level}">${rank.icon} ${rank.name}</div></div>
      <div class="score-layout">
        <div><div class="case-results">${entries.map(({ item, index }) =>
          `<div><b>${number(index)} · ${item.title}</b>${resultText(state.results[item.id])}</div>`).join('')}</div>
          ${received ? `<p class="total">Звёзды пары ${stars}/6</p>` : ''}
          <p class="receipt-label">Код для напарника · ${number(own.index)}</p>
          ${readout(receipt, 'Код для напарника', 'receipt')}
        </div>
        ${received ? '' : `<div class="partner-code"><b>Код напарника · ${number(partner.index)}</b>
          ${keypad('Код напарника')}</div>`}
      </div>
      ${button('leave-scores', state.phase === 'final' ? 'К итогам' : last ? 'Ваш итог' : 'Сменить роли', 'primary')}
      ${received || state.phase === 'final' ? '' : '<p>Очки можно ввести после игры</p>'}`, 'scores');
  }

  function final() {
    const results = Object.values(state.results);
    const stars = results.reduce((sum, result) => sum + result.stars, 0);
    const best = Math.max(0, ...results.map((result) => result.seconds));
    return radio(`<h1>Все дела закрыты!</h1>
      <div class="total"><b>Дела ${cards.length}/${cards.length}</b><b>★ ${stars}/${cards.length * 3}</b>
        <b>Лучший остаток ${time(best)}</b></div>
      <div class="actions">${Object.entries(L.ranks).map(([level, rank]) => {
        const pending = cards.some((item) => item.level === level && !state.results[item.id]);
        return button('score:' + level, `${rank.icon} ${rank.name}${pending ? ' · Ждём очки' : ''}`);
      }).join('')}</div>
      ${button('reset', 'Новая пара', 'quiet')}`, 'scores');
  }

  function updateTimer() {
    const clock = document.querySelector('#clock');
    if (!clock) return;
    const seconds = remaining();
    if (seconds === 0 && !clock.classList.contains('expired')) render();
    else if (clock.textContent !== time(seconds)) clock.textContent = time(seconds);
  }

  function syncAudio(gesture = false) {
    const phase = state.phase === 'play' && remaining() === 0 ? 'help' : state.phase;
    audio.sync(state.audible, phase, gesture);
  }

  function render() {
    sound.textContent = state.audible ? '♪ Звук' : '♪ Тихо';
    sound.setAttribute('aria-label', state.audible ? 'Выключить звук' : 'Включить звук');
    sound.setAttribute('aria-pressed', String(state.audible));
    status.innerHTML = state.code
      ? `<b>${number(state.index)}</b><span>${L.ranks[card().level].name}</span>
        ${state.initialRole ? `<span>${roles[roleAt(state.index)]}</span>` : ''}
        ${state.phase === 'play' ? `<b id="clock" class="${remaining() === 0 ? 'expired' : ''}">${time(remaining())}</b>` : ''}`
      : '';
    try {
      if (state.phase === 'play') app.innerHTML = roleAt(state.index) === 'book' ? book() : device();
      else if (state.phase === 'review') app.innerHTML = review();
      else if (state.scoreLevel) app.innerHTML = roundScores();
      else if (state.phase === 'final') app.innerHTML = final();
      else app.innerHTML = setup();
    } catch (error) {
      console.error(error);
      app.innerHTML = radio(`<h1>Проверьте версию</h1><p>Позовите тьютора</p>${button('reset', 'Начать заново', 'primary')}`);
    }
    syncAudio();
  }

  function verifyCode(code) {
    state = { ...fresh(state.audible), phase: 'verify', code };
  }

  function acceptCode() {
    if (!L.isCode(state.digits)) return;
    if (state.phase === 'join') {
      verifyCode(state.digits);
      return;
    }
    if (!state.scoreLevel) return;
    const index = cards.findIndex((item, index) => item.level === state.scoreLevel && roleAt(index) === 'book');
    const partner = cards[index];
    if (state.results[partner.id]) return;
    const result = L.decodeResult(state.digits, state.code, partner, index + 1);
    if (!result) {
      state.codeError = true;
      return 'wrong';
    }
    state.results[partner.id] = result;
    state.digits = '';
    state.codeError = false;
    return 'good';
  }

  function startCase() {
    Object.assign(state, {
      phase: 'play', deadline: Date.now() + L.ranks[card().level].seconds * 1000,
      step: 0, errors: 0, hints: 0, page: 0, revealed: false, mistake: false, showHelp: false,
    });
  }

  function enterCommand(id) {
    const { answer } = data();
    if (answer[state.step].action !== id) {
      state.errors++;
      state.mistake = true;
      return 'wrong';
    }
    state.step++;
    state.showHelp = false;
    state.mistake = false;
    if (state.step < answer.length) return 'good';
    state.results[card().id] = L.award(remaining(), state.errors, state.hints);
    state.phase = 'review';
    return 'open';
  }

  function nextCase() {
    state.index++;
    state.phase = 'verify';
  }

  function act(action, value) {
    switch (action) {
      case 'create': verifyCode(String(Math.floor(Math.random() * 10000)).padStart(4, '0')); break;
      case 'join': state.phase = 'join'; break;
      case 'digit':
        if (state.digits.length < 4) state.digits += value;
        state.codeError = false;
        break;
      case 'erase': state.digits = state.digits.slice(0, -1); state.codeError = false; break;
      case 'accept': return acceptCode();
      case 'role': state.initialRole = value; break;
      case 'start': startCase(); break;
      case 'page': state.page = Number(value); state.revealed = false; break;
      case 'show': state.revealed = true; break;
      case 'reported': state.phase = 'review'; break;
      case 'hint':
        if (!state.showHelp && remaining() > 0) state.hints++;
        state.showHelp = true;
        break;
      case 'command': return enterCommand(value);
      case 'next':
        if (cards[state.index + 1]?.level === card().level) nextCase();
        else {
          state.phase = 'seal';
          state.scoreLevel = card().level;
        }
        break;
      case 'leave-scores':
        state.scoreLevel = '';
        state.digits = '';
        state.codeError = false;
        if (state.phase !== 'final') {
          if (state.index + 1 < cards.length) nextCase();
          else state.phase = 'final';
        }
        break;
      case 'score': state.scoreLevel = value; break;
      case 'reset': state = fresh(state.audible); break;
    }
  }

  app.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target || target.disabled) return;
    const [name, value] = target.dataset.action.split(':');
    const before = state.phase;
    const effect = act(name, value);
    save();
    render();
    syncAudio(true);
    if (effect || state.phase === before) audio.effect(effect || 'click');
  });

  sound.addEventListener('click', () => {
    state.audible = !state.audible;
    save();
    render();
    syncAudio(true);
  });
  document.addEventListener('visibilitychange', () => syncAudio());
  window.addEventListener('pagehide', () => audio.sync(false, state.phase));
  window.addEventListener('pageshow', () => syncAudio());
  setInterval(updateTimer, 200);
  render();
})();
