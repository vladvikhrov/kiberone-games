/* Карточки идут в порядке прохождения. Чтобы заменить дело, возьмите карточку
   с тем же level и rule. picture — силуэт из style.css. В templates 0, 1 и 2
   обозначают три разные пары «лампа → команда». Порядок задаёт ответ.
   В каждом шаблоне нужны все три цифры. В «Про» добавьте одну interference,
   в repeat — одну repeat после обычной лампы, в skip — одну dark.
   При изменении шаблонов или порядка дел поднимите VERSION в logic.js.
   Для партии запустите одну версию игры на обоих ноутбуках. */
(function (root) {
  'use strict';

  const levels = [
    {
      id: 'lantern', level: 'novice', rule: 'match', title: 'Фонарь', picture: 'lantern',
      templates: [[0, 2, 1], [2, 1, 0]],
      ask: 'Назови узор', tell: 'Спроси, какой узор', mistake: 'Сверь узор лампы',
      hint: 'Найди такой узор в книге', reward: 'Фонарь зажёгся!',
    },
    {
      id: 'case', level: 'novice', rule: 'match', title: 'Чемодан', picture: 'case',
      templates: [[1, 0, 1, 2], [2, 0, 1, 0]],
      ask: 'Называй лампы по порядку', tell: 'Объясняй по одной лампе', mistake: 'Сверь текущую лампу',
      hint: 'Смотри на лампу в рамке', reward: 'Чемодан открыт!',
    },
    {
      id: 'radio', level: 'pro', rule: 'interference', title: 'Радио', picture: 'radio-set',
      templates: [[0, 'interference', 1, 2], [2, 0, 'interference', 1]],
      ask: 'Назови цвет и форму', tell: 'Спроси про цвет и форму', mistake: 'Сверь узор и форму',
      hint: 'Найди такую форму с тем же узором', reward: 'Радио настроено!',
      ruleText: 'Зигзаг — помеха', ruleMistake: 'Это помеха. Спроси, что нажать',
      ruleHint: 'Зигзаг — нажми «Убрать»',
    },
    {
      id: 'scanner', level: 'pro', rule: 'interference', title: 'Сканер', picture: 'scanner',
      templates: [[1, 2, 'interference', 0], [2, 'interference', 0, 1]],
      ask: 'Вместе сверьте форму и узор', tell: 'Попроси описать лампу', mistake: 'Одинаковый узор? Сверь форму',
      hint: 'Сравни форму и узор с книгой', reward: 'Сканер включён!',
      ruleText: 'Зигзаг — помеха', ruleMistake: 'У зигзага своя кнопка',
      ruleHint: 'Зигзаг — нажми «Убрать»',
    },
    {
      id: 'recorder', level: 'hacker', rule: 'repeat', title: 'Диктофон', picture: 'recorder',
      templates: [[0, 'repeat', 1, 2, 0], [2, 0, 'repeat', 1, 2]],
      ask: 'Спроси про двойную рамку', tell: 'Объясни двойную рамку', mistake: 'Сверь узор лампы',
      hint: 'Найди узор в книге', reward: 'Запись готова!',
      ruleText: 'Двойная рамка — повтори прошлую команду', ruleMistake: 'Посмотри на команду слева',
      ruleHint: 'Двойная рамка — возьми команду слева',
    },
    {
      id: 'beacon', level: 'hacker', rule: 'skip', title: 'Маяк', picture: 'beacon',
      templates: [[0, 'dark', 2, 1, 0], [2, 1, 0, 'dark', 1]],
      ask: 'Спроси про тёмную лампу', tell: 'Объясни тёмную лампу', mistake: 'Сверь лампу в рамке',
      hint: 'Найди узор в книге', reward: 'Маяк светит!',
      ruleText: 'Тёмная лампа — шаг пропусти', ruleMistake: 'Лампа тёмная. Спроси, что нажать',
      ruleHint: 'Тёмная лампа — нажми «Пропуск»',
    },
  ];

  if (typeof module === 'object' && module.exports) module.exports = levels;
  else root.CaseLevels = levels;
})(globalThis);
