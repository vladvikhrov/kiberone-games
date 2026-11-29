'use strict';

const RAID_VIEW = (() => {
  const byId = id => document.getElementById(id);
  const { icon, star, sensorSignal, scout, object, objective, startScene, abilityScene, scoutBadge } = RAID_ART;
  const place = (element, x, y) => {
    element.style.setProperty('--x', x);
    element.style.setProperty('--y', y);
  };
  const button = (label, picture) => icon(picture) + '<span>' + label + '</span>';

  const programElement = byId('program');
  const handElement = byId('hand');
  const fieldElement = byId('field');
  const chapters = ['Разведка', 'Препятствия', 'Повторы', 'Спасение'];
  let fieldView;

  function init() {
    byId('brand-icon').innerHTML = icon('radar');
    byId('start-art').innerHTML = startScene();
    byId('summary-art').innerHTML = scoutBadge();
    byId('show-results').textContent = 'К итогам';
    byId('replay-first').innerHTML = button('К первому уровню', 'step');
  }

  function screen(name) {
    for (const id of ['start', 'level', 'milestone', 'summary']) byId(id + '-screen').hidden = id !== name;
  }

  function levelBadge(state, index, locked = false) {
    const { title, bonus } = RAID_DATA.levels[index];
    const unlocked = index === 0 || state.stars[index - 1] > 0;
    const count = state.stars[index];
    const badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'level-tab';
    badge.dataset.level = index;
    badge.disabled = !unlocked || locked;
    badge.setAttribute('aria-label', 'Уровень ' + (index + 1) + '. ' + title + '. Звёзд: ' + count);
    if (state.screen === 'level' && state.level === index) badge.setAttribute('aria-current', 'step');
    if (!unlocked) badge.classList.add('locked');

    const number = document.createElement('span');
    number.className = 'tab-number';
    number.textContent = index + 1;
    const medals = document.createElement('span');
    medals.className = 'tab-medals';
    medals.setAttribute('aria-hidden', 'true');
    if (unlocked) {
      const limit = 1 + (bonus?.stars ?? 0);
      for (let i = 0; i < limit; i++) medals.insertAdjacentHTML('beforeend', '<i class="' + (i < count ? 'earned' : '') + '">' + star() + '</i>');
    } else {
      medals.innerHTML = icon('lock');
    }
    badge.append(number, medals);
    return badge;
  }

  function progress(state, locked = false) {
    const summary = state.screen === 'summary';
    const total = campaignScore(state.stars);
    const score = byId('stars-total');
    score.setAttribute('aria-label', 'Всего звёзд: ' + total);
    score.innerHTML = star() + '<strong>' + total + '</strong>';
    score.hidden = summary;
    const results = byId('show-results');
    results.hidden = summary || !state.stars.at(-1);
    results.disabled = locked;

    const nav = byId('levels');
    nav.hidden = summary;
    if (!summary) {
      nav.replaceChildren(...chapters.map((name, chapter) => {
        const group = document.createElement('div');
        group.className = 'nav-chapter';
        const label = document.createElement('span');
        label.className = 'chapter-name';
        label.textContent = name;
        group.append(label);
        for (let i = 0; i < 3; i++) group.append(levelBadge(state, chapter * 3 + i, locked));
        return group;
      }));
    }
    byId('start').innerHTML = button(state.stars[0] ? 'Продолжить' : 'Играть', 'play');
  }

  function buildField(level, board, index) {
    byId('level-screen').classList.toggle('has-repeat', Boolean(level.hand['×']));
    byId('chapter-name').textContent = 'Глава ' + (Math.floor(index / 3) + 1) + ' / ' + chapters[Math.floor(index / 3)];
    byId('level-number').textContent = 'Уровень ' + (index + 1);
    byId('level-title').textContent = level.title;
    byId('goal-art').innerHTML = objective(level.goal.art || level.goal.icon, level.goal.count);
    const tasks = level.goal.tasks ?? [level.goal.first, level.goal.text].filter(Boolean).map(text => ({ text }));
    const taskLines = tasks.map(({ kind, text }) => {
      const line = document.createElement('p');
      if (kind) {
        line.className = 'goal-task';
        line.dataset.task = kind;
        line.innerHTML = '<i>' + icon('check') + '</i><span></span>';
        line.querySelector('span').textContent = text;
      } else {
        line.textContent = text;
      }
      return line;
    });
    byId('goal-text').replaceChildren(...taskLines);

    const bonus = byId('bonus');
    bonus.hidden = !level.bonus;
    if (level.bonus) {
      bonus.innerHTML = '<div class="bonus-battery">' + (level.bonus.cell ? object('bonus') : star()) + '</div><span></span><i>' + star() + '</i>';
      bonus.querySelector('span').textContent = level.bonus.label;
    }

    const grid = document.createElement('div');
    grid.className = 'board';
    grid.style.setProperty('--cols', board.width);
    grid.style.setProperty('--rows', board.height);
    grid.setAttribute('role', 'img');
    grid.setAttribute('aria-label', 'Карта. ' + level.title);
    const tileLayer = document.createElement('div');
    tileLayer.className = 'tiles';
    const names = { '~': 'gap', '!': 'laser', P: 'patrol', H: 'sensor', '#': 'wall', B: 'battery', T: 'drone', D: 'rescue', X: 'gate', F: level.goal.icon };
    const tiles = board.tiles.map(({ x, y, kind }) => {
      const tile = document.createElement('div');
      const name = kind === level.bonus?.cell ? 'bonus' : names[kind];
      tile.className = 'tile tile-' + (name || (kind === '>' ? 'start' : 'floor'));
      tile.dataset.cell = RAID_LOGIC.key(x, y);
      if (name) tile.innerHTML = '<div class="tile-object">' + object(name) + '</div>';
      if (kind === '>') tile.innerHTML = '<div class="origin-mark">' + icon('radar') + '</div>';
      tileLayer.append(tile);
      return tile;
    });

    const route = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    route.classList.add('route');
    route.setAttribute('viewBox', '0 0 ' + board.width * 100 + ' ' + board.height * 100);
    route.setAttribute('aria-hidden', 'true');
    const robot = document.createElement('div');
    robot.className = 'robot';
    robot.innerHTML = '<div class="robot-body">' + scout() + '</div><div class="robot-turn">' +
      '<span class="robot-arrow">' + icon('step') + '</span></div>' +
      '<span class="sensor-signal" aria-hidden="true" hidden></span>';
    const companion = document.createElement('div');
    companion.className = 'robot-companion';
    companion.innerHTML = object('drone');
    companion.hidden = true;
    robot.append(companion);
    const flash = document.createElement('div');
    flash.className = 'field-flash';
    flash.hidden = true;
    grid.append(tileLayer, route, flash, robot);

    const columnLabels = document.createElement('div');
    columnLabels.className = 'map-columns';
    const rowLabels = document.createElement('div');
    rowLabels.className = 'map-rows';
    function coordinate(text) {
      const label = document.createElement('span');
      label.textContent = text;
      return label;
    }
    columnLabels.append(...Array.from({ length: board.width }, (_, i) => coordinate('АБВГДЕЖЗИК'[i])));
    rowLabels.append(...Array.from({ length: board.height }, (_, i) => coordinate(i + 1)));
    grid.append(columnLabels, rowLabels);
    fieldElement.replaceChildren(grid);
    fieldView = { tiles, board, route, robot, companion, flash, tasks: taskLines.filter(line => line.dataset.task) };
  }

  function field(robot, effect = null, error = null, won = 0) {
    const view = fieldView;
    place(view.robot, robot.x, robot.y);
    view.robot.style.setProperty('--turn', robot.turn);
    view.robot.classList.toggle('celebrate', won > 0);
    view.robot.classList.toggle('shielded', robot.shield);
    view.robot.dataset.signal = robot.signal || '';
    const signal = view.robot.querySelector('.sensor-signal');
    signal.hidden = !robot.signal;
    signal.innerHTML = robot.signal ? sensorSignal(robot.signal) : '';

    const badCell = error?.cell;
    view.companion.hidden = robot.rescuedDrones.size === 0;
    const done = { rescue: true, gate: true, exit: won > 0 };
    for (const [index, tile] of view.board.tiles.entries()) {
      const element = view.tiles[index];
      const position = RAID_LOGIC.key(tile.x, tile.y);
      const rescued = robot.rescuedDrones.has(position);
      element.classList.toggle('collected', robot.collected.has(position) || rescued);
      element.classList.toggle('tile-error', badCell?.x === tile.x && badCell?.y === tile.y);

      if (tile.kind === 'D' && !rescued) done.rescue = false;
      if (tile.kind === 'X') {
        const open = robot.openGates.has(position);
        if (!open) done.gate = false;
        if (open !== element.classList.contains('gate-open')) {
          element.classList.toggle('gate-open', open);
          element.querySelector('.tile-object').innerHTML = object('gate', open);
        }
      }
      if (tile.kind === 'T') {
        const quiet = robot.quietDrones.has(position);
        if (element.classList.toggle('quiet', quiet) !== (element.dataset.quiet === 'true')) {
          element.querySelector('.tile-object').innerHTML = object('drone', quiet);
          element.dataset.quiet = quiet;
        }
      }
      if (tile.kind === 'F' && element.classList.contains('tile-beacon')) {
        if (element.classList.toggle('beacon-on', won > 0) !== (element.dataset.on === 'true')) {
          element.querySelector('.tile-object').innerHTML = object('beacon', won > 0);
          element.dataset.on = won > 0;
        }
      }
    }

    for (const line of view.tasks) line.classList.toggle('done', done[line.dataset.task]);

    view.flash.hidden = !effect;
    if (effect) {
      place(view.flash, effect.x, effect.y);
      view.flash.style.setProperty('--beam', (180 + robot.turn * 90) + 'deg');
      view.flash.className = 'field-flash flash-' + effect.kind;
      if (effect.kind === 'collect') {
        const tile = view.board.tiles[effect.y * view.board.width + effect.x];
        view.flash.innerHTML = object(tile.kind === 'B' ? 'battery' : 'bonus');
      } else {
        view.flash.innerHTML = effect.kind === 'rescue' ? object('drone') : icon('pulse');
      }
    }
    byId('bonus').classList.toggle('taken', robot.bonus || won > 1);
    byId('goal-title').closest('.goal-panel').classList.toggle('goal-missed', Boolean(error?.end));
  }

  function resetField(robot) {
    fieldElement.classList.add('reset-pose');
    for (const motion of fieldElement.getAnimations({ subtree: true })) motion.cancel();
    field(robot);
    // Зафиксировать стартовую клетку без обратного проезда по пройденному пути.
    fieldView.robot.getBoundingClientRect();
    fieldElement.classList.remove('reset-pose');
  }

  function animateCommand(frame, collision) {
    const body = fieldView.robot.querySelector('.robot-body');
    for (const motion of body.getAnimations()) motion.cancel();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const poses = {
      'Ш': ['translateY(0)', 'translateY(-10%) rotate(-4deg)', 'translateY(0)'],
      'Р': ['scale(1.08,.88)', 'translateY(-47%) scale(1.09)', 'scale(1.1,.87)', 'none'],
      'П': ['none', 'rotate(19deg) translateX(5%)', 'none'],
      'Л': ['none', 'rotate(-19deg) translateX(-5%)', 'none'],
      'У': ['none', 'scale(.9,1.13)', 'scale(1.08,.94)', 'none'],
      'И': ['none', 'scale(.82)', 'scale(1.14)', 'none'],
      '?': ['none', 'translateY(-8%) rotate(-9deg)', 'rotate(8deg)', 'none']
    };
    const transforms = collision ? ['none', 'translateX(-12%) rotate(-9deg)', 'translateX(9%)', 'translateX(-5%)', 'none'] : poses[frame.card];
    if (transforms) body.animate(transforms.map(transform => ({ transform })), { duration: 425, easing: 'ease-in-out' });
  }

  function preview(points) {
    const { route } = fieldView;
    const mapped = points.map(({ x, y }) => [50 + x * 100, 49 + y * 100]);
    route.innerHTML = mapped.length
      ? '<polyline points="' + mapped.map(point => point.join(',')).join(' ') + '"/>' +
        '<circle cx="' + mapped.at(-1)[0] + '" cy="' + mapped.at(-1)[1] + '" r="5"/>'
      : '';
  }

  function gap(index, selected, parent, full) {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = 'gap';
    element.dataset.insert = index;
    element.dataset.parent = parent;
    element.dataset.full = String(full);
    element.setAttribute('aria-label', (parent === '' ? 'Вставить на место ' : 'Вставить в повтор на место ') + (index + 1));
    element.setAttribute('aria-pressed', String(selected));
    element.innerHTML = '<span>' + icon('plus') + '</span>';
    return element;
  }

  function program(cards, insertion) {
    function cardButton(id, index, parent) {
      const card = RAID_DATA.cards[id];
      const element = document.createElement('button');
      element.type = 'button';
      element.className = 'program-card card-' + card.icon;
      element.dataset.remove = index;
      element.dataset.parent = parent;
      element.dataset.card = id;
      element.setAttribute('aria-label', 'Убрать карту. ' + card.label);
      element.innerHTML = '<span class="program-number">' + (index + 1) + '</span>' + icon(card.icon);
      return element;
    }
    function strip(items, container, parent = '') {
      const full = parent !== '' && items.length >= 3;
      const slot = index => gap(index, insertion?.index === index && insertion.parent === parent, parent, full);
      container.append(slot(0));
      items.forEach((item, index) => {
        if (typeof item === 'string') container.append(cardButton(item, index, parent));
        else {
          const block = document.createElement('div');
          block.className = 'repeat-block';
          block.dataset.block = index;
          const head = document.createElement('div');
          head.className = 'repeat-head';
          head.append(cardButton('×', index, ''));
          const pass = document.createElement('span');
          pass.className = 'repeat-pass';
          pass.setAttribute('aria-label', 'Два прохода');
          pass.innerHTML = '<b>Повтори ×2</b><span data-pass="1">1</span><span data-pass="2">2</span>';
          head.append(pass);
          const children = document.createElement('div');
          children.className = 'repeat-children';
          strip(item.repeat, children, String(index));
          if (item.repeat.length === 0) {
            const placeholder = document.createElement('span');
            placeholder.className = 'repeat-empty';
            placeholder.textContent = '1–3 карты';
            children.append(placeholder);
          }
          block.append(head, children);
          container.append(block);
        }
        container.append(slot(index + 1));
      });
    }
    programElement.replaceChildren();
    strip(cards, programElement);
    const end = document.createElement('span');
    end.className = 'program-end';
    end.textContent = 'Конец';
    programElement.append(end);
    const count = RAID_LOGIC.physicalCards(cards).length;
    byId('program-count').textContent = count + ' карт' + (count === 1 ? 'а' : count >= 2 && count <= 4 ? 'ы' : '');
    byId('program-hint').textContent = insertion?.parent ? 'Добавь карту в повтор. Чтобы выйти, нажми + снаружи.'
      : insertion ? 'Выбери карту в руке' : 'Перетащи карту или нажми, чтобы убрать. Плюс — место вставки.';
  }

  function hand(level, cards, deal, insideRepeat) {
    const used = RAID_LOGIC.physicalCards(cards);
    handElement.replaceChildren();
    handElement.classList.toggle('deal', deal);
    Object.entries(level.hand).forEach(([id, count], index) => {
      const card = RAID_DATA.cards[id];
      const left = count - used.filter(card => card === id).length;
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.className = 'hand-card card-' + card.icon;
      choice.dataset.add = id;
      choice.dataset.left = left;
      choice.dataset.blocked = String(id === '×' && Boolean(insideRepeat));
      choice.style.setProperty('--deal-index', index);
      choice.setAttribute('aria-label', card.label + '. Карт осталось: ' + left);
      choice.innerHTML = '<span class="hand-icon">' + icon(card.icon) + '</span><strong>' +
        card.label + '</strong><span class="count">×' + left + '</span>';
      handElement.append(choice);
    });
  }

  function phase(name, hasCards) {
    const editing = name === 'edit';
    byId('program-hint').hidden = !editing;
    for (const item of programElement.querySelectorAll('button')) item.disabled = !editing || item.dataset.full === 'true';
    for (const item of handElement.querySelectorAll('button')) {
      item.disabled = !editing || Number(item.dataset.left) === 0 || item.dataset.blocked === 'true';
    }

    const main = byId('action');
    main.disabled = name === 'run' || (editing && !hasCards);
    const choices = {
      edit: ['Пуск', 'play'],
      run: ['В пути', 'play'],
      error: ['Ещё раз', 'retry'],
      win: ['Дальше', 'step'],
    };
    main.innerHTML = button(...choices[name]);
    byId('retry').hidden = name !== 'win';
    byId('retry').innerHTML = button('Ещё раз', 'retry');
  }

  function markCard(step, tone) {
    for (const item of programElement.querySelectorAll('.is-running, .is-error')) {
      item.classList.remove('is-running', 'is-error');
    }
    for (const badge of programElement.querySelectorAll('[aria-current="true"]')) badge.removeAttribute('aria-current');
    if (typeof step === 'number') step = { index: step };
    if (step.index < 0) {
      if (step.end) programElement.querySelector('.program-end').classList.add(tone);
      return;
    }
    const parent = step.child === undefined ? '' : String(step.index);
    const index = step.child ?? step.index;
    const card = programElement.querySelector('[data-remove="' + index + '"][data-parent="' + parent + '"]');
    card?.classList.add(tone);
    if (step.pass) {
      const block = programElement.querySelector('[data-block="' + step.index + '"]');
      block.classList.add(tone);
      block.querySelector('[data-pass="' + step.pass + '"]').setAttribute('aria-current', 'true');
    }
  }

  function milestone(state) {
    screen('milestone');
    const data = RAID_DATA.unlocks[state.level];
    const card = RAID_DATA.cards[data.card];
    byId('milestone-title').textContent = card.label;
    byId('milestone-text').textContent = data.text;
    byId('milestone-art').innerHTML = abilityScene(card.icon);
    byId('next-chapter').innerHTML = button('Уровень ' + (state.level + 2), 'step');
    byId('demo-play').innerHTML = button('Повторить пример', 'retry');
    progress(state);
  }

  function summary(state) {
    screen('summary');
    byId('summary-completed').textContent = state.stars.filter(Boolean).length + ' / ' + RAID_DATA.levels.length;
    byId('summary-total').textContent = campaignScore(state.stars) + ' / ' + RAID_MAX_STARS;
    byId('summary-best').textContent = 'Лучший результат в этом окне: ' + state.bestStars + ' / ' + RAID_MAX_STARS;
    byId('summary-levels').replaceChildren(...chapters.map((name, chapter) => {
      const group = document.createElement('div');
      group.className = 'summary-chapter';
      const label = document.createElement('h2');
      label.textContent = name;
      const badges = document.createElement('div');
      badges.className = 'summary-badges';
      for (let offset = 0; offset < 3; offset++) badges.append(levelBadge(state, chapter * 3 + offset));
      group.append(label, badges);
      return group;
    }));
    progress(state);
  }

  function demo(data, board) {
    const area = byId('demo');
    area.replaceChildren();
    const commands = document.createElement('div');
    commands.className = 'demo-commands';
    const demoCard = id => {
      const card = RAID_DATA.cards[id];
      return '<span class="demo-card card-' + card.icon + '" title="' + card.label + '">' + icon(card.icon) + '</span>';
    };
    for (const card of data.program) {
      const item = document.createElement('div');
      item.className = 'demo-command';
      item.innerHTML = typeof card === 'string' ? demoCard(card) : demoCard('×') + card.repeat.map(demoCard).join('');
      commands.append(item);
    }

    const strip = document.createElement('div');
    strip.className = 'demo-strip';
    const names = { '~': 'gap', '!': 'laser', F: 'exit' };
    for (const tile of board.tiles) {
      const cell = document.createElement('div');
      const name = names[tile.kind];
      cell.className = 'demo-cell tile-' + (name || 'floor');
      if (name) cell.innerHTML = object(name);
      strip.append(cell);
    }
    const robot = document.createElement('div');
    robot.className = 'demo-robot';
    robot.innerHTML = scout();
    robot.style.width = (100 / board.width) + '%';
    strip.append(robot);

    const message = document.createElement('div');
    message.className = 'demo-message';
    area.append(commands, strip, message);

    return (robotState, frame) => {
      robot.style.left = (robotState.x * 100 / board.width) + '%';
      robot.classList.toggle('shielded', robotState.shield);
      for (const [index, item] of [...commands.children].entries()) {
        item.classList.toggle('is-running', index === frame?.index);
      }
      if (robotState.signal) message.innerHTML = signalLabel(robotState.signal);
      else if (frame?.pass) message.textContent = 'Проход ' + frame.pass + '/2';
      else if (robotState.x === board.width - 1) message.textContent = 'Робот у выхода';
      else message.textContent = robotState.x === 0 ? 'Робот на старте' : 'Робот в пути';
    };
  }

  function signalLabel(signal) {
    const text = signal === 'red' ? 'Красный. Щит поднят' : 'Зелёный. Луча нет';
    return '<i>' + sensorSignal(signal) + '</i><span>' + text + '</span>';
  }

  function sensorStatus(signal) {
    const element = byId('status');
    element.className = 'status status-run sensor-text';
    element.innerHTML = signalLabel(signal);
  }

  function status(tone, text, stars = 0) {
    const element = byId('status');
    const pictures = { edit: 'radar', run: 'play', error: 'alert', win: 'check' };
    element.className = 'status status-' + tone;
    element.innerHTML = '<i>' + icon(pictures[tone]) + '</i><span></span>';
    element.querySelector('span').textContent = text;
    if (stars) {
      const award = document.createElement('div');
      award.className = 'run-stars';
      award.setAttribute('aria-label', 'Получено звёзд: ' + stars);
      award.innerHTML = star().repeat(stars);
      element.append(award);
    }
  }

  return { init, screen, progress, buildField, field, resetField, animateCommand, preview, program, hand, phase, markCard, status, sensorStatus, milestone, summary, demo };
})();
