const el = (q) => document.querySelector(q);
let current,
  stage = 0;
function button(label, action, slot, primary = false) {
  const b = document.createElement('button');
  b.textContent = label;
  if (primary) b.className = 'go';
  b.onclick = async () => {
    if (typeof action === 'function') return action();
    try {
      el('#notice').textContent = (await panel.send(action, current.rev, slot)) || '';
    } catch {
      el('#notice').textContent = 'Не удалось выполнить. Проверьте место на диске.';
    }
  };
  el('#actions').append(b);
  return b;
}
function pinField(label) {
  const field = document.createElement('input');
  field.type = 'password';
  field.autocomplete = 'off';
  field.inputMode = 'numeric';
  field.maxLength = 8;
  field.id = 'adult';
  const wrap = document.createElement('label');
  wrap.append(label, field);
  el('#actions').append(wrap);
  return () => {
    const pin = field.value;
    field.value = '';
    return pin;
  };
}
function draw(s) {
  current = s;
  const { tutor, phase, online, game, slots, version, mismatch } = s;
  const assigned = phase !== 'free';
  el('#notice').textContent =
    assigned && !s.teacherOnline ? 'Окно тьютора закрыто. Через две минуты откроется библиотека.' : '';
  el('aside').hidden = !tutor;
  el('header').className = tutor ? 'dark' : '';
  el('#role').textContent = tutor ? 'Игры школы' : 'Игры';
  el('#actions').replaceChildren();
  const title = (step, h, text) => {
    el('#step').textContent = step;
    el('h1').textContent = h;
    el('#info').textContent = text;
  };
  const next = (n) => () => {
    stage = n;
    draw(s);
    el('button')?.focus();
  };
  const back = () => button('Назад', next(0));
  if (tutor) {
    if (!online) button('Открыть окно ученика', 'connect');
    if (!assigned) {
      if (stage === 0) {
        title('01 / 04　Режим', 'Как будем играть?', online ? 'ПК 01 подключён' : 'Нет участников');
        button('Свободная игра', 'free');
        button('Занятие', next(1), null, true);
      } else if (stage === 1) {
        title('02 / 04　Игра', 'Выберите игру', 'Сохранение на этом компьютере · 45 минут');
        button('Новогодний ПК · Мастерская ' + version, next(2), null, true);
        back();
      } else {
        title(
          '03 / 04　Участники',
          'Группа 01',
          game ? 'Дождитесь выхода из свободной игры.' : online ? 'ПК 01 подключён' : 'Нет участников',
        );
        const readPin = pinField('Придумайте PIN тьютора на занятие · 4–8 цифр');
        button(
          'Назначить ПК 01',
          async () => {
            try {
              el('#notice').textContent = (await panel.send('assign', s.rev, readPin())) || '';
            } catch {
              el('#notice').textContent = 'Не удалось назначить занятие.';
            }
          },
          null,
          true,
        ).disabled = !online || game;
        back();
      }
    } else {
      stage = 0;
      const status = !online
        ? 'Потеряна связь'
        : mismatch
          ? 'Обновите игру'
          : game
            ? 'Играет'
            : phase === 'waiting'
              ? 'Подключён · выбирает слот'
              : 'Готов';
      title(
        phase === 'playing' ? 'Занятие идёт' : '04 / 04　Общий старт',
        'Мастерская · ' + s.version,
        'ПК 01　' + status + (s.failed ? ' · Не удалось сохранить' : ''),
      );
      if (phase !== 'playing')
        button('Начать занятие', 'start', null, true).disabled = !online || phase !== 'ready' || mismatch;
      else button('Вернуть к игре', 'return', null, true).disabled = mismatch;
      const readPin = pinField('PIN тьютора для завершения');
      button('Завершить занятие', async () => {
        if (confirm('Открыть библиотеку ученику? Последняя запись останется.')) {
          try {
            el('#notice').textContent = (await panel.send('finish', s.rev, readPin())) || '';
          } catch {
            el('#notice').textContent = 'Не удалось завершить. Проверьте место на диске.';
          }
        }
      });
    }
    return;
  }
  if (assigned && mismatch) {
    title('Занятие', 'Версии различаются', 'Позови тьютора. Нужна версия ' + s.version);
    return;
  }
  if (game) {
    title(
      'ПК 01',
      'Игра открыта',
      s.failed ? 'Не удалось сохранить. Оставь окно открытым.' : 'Вернись к заданию.',
    );
    button('Вернуться', 'return', null, true);
    return;
  }
  if (phase === 'ready') {
    title('Занятие', 'Всё готово', 'Дождись старта.');
    return;
  }
  if (phase === 'playing') {
    title('Занятие', 'Твоя мастерская', 'Возвращайся к заказу.');
    button('Продолжить', 'return', null, true);
    return;
  }
  title(
    assigned ? 'Занятие' : 'Свободная игра',
    'Мастерская',
    'Выбери свой значок. На этом ноутбуке у каждого своя игра.',
  );
  slots.forEach(({ label, occupied, error }, i) => {
    button(
      label + ' · ' + (error ? 'Ошибка чтения' : occupied ? 'Продолжить' : 'Новая игра'),
      'choose',
      i + 1,
      occupied,
    ).disabled = error;
  });
  if (!assigned) button('Киберпочта · без сохранения', 'mail');
}
panel.update(draw);
panel.send('hello');
