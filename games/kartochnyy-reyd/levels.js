// Пример для Влада: замени поле первого уровня на ">...Bb" и увеличь Ш до 5.
// Чтобы передвинуть бонус, перенеси b в свободную клетку, заменив старую b на точку.
// bonus.cell задаёт символ бонуса; bonus.stars — сколько звёзд он добавит.
// Строки поля одинаковой длины, / разделяет ряды, > — старт вправо, . — пол,
// # — стена, B — обязательная батарейка, b — бонус, T — дрон, F — выход или маяк.
// ~ — разрыв, H — площадка, ! — луч, P — неподвижный патруль.
// D — дрон, которого подбирают при входе на клетку; X — заслон, который открывают импульсом.
// bonus.maxCards — предел физических карт для звезды, bonus.checks — число проверок датчика.
// Программа повтора хранится как { repeat: ['Ш', 'П', 'Ш'] }.
// Цель batteries требует собрать все B и закончить программу на F.

function exitGoal() {
  return { type: 'exit', icon: 'exit', text: 'Дойди до выхода', done: 'Выход найден!' };
}

function batteriesGoal(count) {
  const first = count === 1 ? 'Забери батарейку' : 'Собери 2 батарейки';
  return { ...exitGoal(), type: 'batteries', art: 'batteries', first, count };
}

const RAID_DATA = {
  cards: {
    Ш: { label: 'Шаг', icon: 'step' },
    Л: { label: 'Налево', icon: 'left' },
    П: { label: 'Направо', icon: 'right' },
    Р: { label: 'Рывок', icon: 'dash' },
    У: { label: 'Укрыться', icon: 'shield' },
    '×': { label: 'Повтори ×2', icon: 'repeat' },
    '?': { label: 'Если красный', icon: 'sensor' },
    И: { label: 'Импульс', icon: 'pulse' },
  },
  levels: [
    {
      title: 'Забери батарейку',
      field: '>..Bb',
      hand: { Ш: 4 },
      goal: { type: 'battery', icon: 'battery', text: 'Забери батарейку', done: 'Батарейка у тебя!' },
      bonus: { cell: 'b', stars: 1, label: 'Бонусная батарейка' },
    },
    {
      title: 'Обойди стену',
      field: '...F/>#../..b.',
      hand: { Ш: 6, Л: 2, П: 2 },
      goal: { type: 'exit', icon: 'exit', text: 'Дойди до выхода', done: 'Выход найден!' },
      bonus: { cell: 'b', stars: 1, label: 'Бонусная батарейка' },
    },
    {
      title: 'Включи маяк',
      field: '>..T.F/####b.',
      hand: { Ш: 7, Л: 2, П: 1, И: 1 },
      goal: {
        type: 'beacon',
        icon: 'beacon',
        text: 'Дойди до маяка',
        first: 'Отключи дрона',
        done: 'Маяк включён!',
      },
      bonus: { cell: 'b', stars: 1, label: 'Бонусная батарейка' },
    },
    {
      title: 'Прыгни через разрыв',
      field: '>..~..F',
      hand: { Ш: 4, Р: 2 },
      goal: exitGoal(),
      bonus: { stars: 1, maxCards: 4, label: 'До 4 карт' },
    },
    {
      title: 'Пройди мимо луча',
      field: '>H!.F/###b.',
      hand: { Ш: 6, Л: 2, П: 1, У: 1 },
      goal: exitGoal(),
      bonus: { cell: 'b', stars: 1, label: 'Бонусная батарейка' },
    },
    {
      title: 'Собери две батарейки',
      field: '>B##/#.##/#.~B/###F',
      hand: { Ш: 4, Л: 1, П: 2, Р: 2 },
      goal: batteriesGoal(2),
      bonus: { stars: 1, maxCards: 7, label: 'До 7 карт' },
    },
    {
      title: 'Пройди коридор',
      field: '>....F',
      hand: { Ш: 5, '×': 1 },
      goal: exitGoal(),
      bonus: { stars: 1, maxCards: 4, label: 'До 4 карт' },
    },
    {
      title: 'Повтори поворот',
      field: '>./#./F.',
      hand: { Ш: 4, П: 2, '×': 1 },
      goal: exitGoal(),
      bonus: { stars: 1, maxCards: 4, label: 'До 4 карт' },
    },
    {
      title: 'Забери энергию',
      field: '>..P###/##..B.F',
      hand: { Ш: 7, Л: 1, П: 1, '×': 1 },
      goal: batteriesGoal(1),
      bonus: { stars: 1, maxCards: 8, label: 'До 8 карт' },
    },
    {
      title: 'Проверь датчик',
      field: '>H!F',
      hand: { Ш: 3, '?': 2 },
      goal: exitGoal(),
      bonus: { stars: 1, checks: 2, label: '2 проверки датчика' },
    },
    {
      title: 'Пройди два луча',
      field: '>..H!!~F',
      hand: { Ш: 5, '?': 2, '×': 1, Р: 1 },
      goal: exitGoal(),
      bonus: { stars: 1, maxCards: 7, label: 'До 7 карт' },
    },
    {
      title: 'Спаси дрона',
      field: '>..H!!~DXF/#.b.######',
      hand: { Ш: 6, Л: 2, П: 2, Р: 2, И: 1, '?': 2, '×': 1 },
      goal: {
        ...exitGoal(),
        type: 'rescue',
        art: 'rescue',
        done: 'Дрон спасён!',
        tasks: [
          { kind: 'rescue', text: 'Забери дрона' },
          { kind: 'gate', text: 'Открой заслон' },
          { kind: 'exit', text: 'Дойди до выхода' },
        ],
      },
      bonus: { cell: 'b', stars: 1, label: 'Бонусная батарейка' },
    },
  ],
  errors: {
    gap: 'Здесь разрыв',
    laser: 'Нужен щит',
    patrol: 'Здесь патруль',
    empty: 'Заполни повтор',
    dashBlocked: 'Луч на пути',
    wall: 'Впереди стена',
    edge: 'Дальше нет пола',
    drone: 'Дрон на пути',
    pulse: 'Подойди к дрону',
    pulseGate: 'Встань перед заслоном',
    gate: 'Открой заслон импульсом',
    rescue: 'Забери дрона',
    battery: 'Забери батарейку',
    exit: 'Дойди до выхода',
    beacon: 'Дойди до маяка',
    activeDrone: 'Отключи дрона',
  },
  // Примеры открытий исполняются тем же движком, что и уровни.
  unlocks: {
    2: { card: 'Р', text: 'Две клетки за раз', field: '>~F', program: ['Р'] },
    5: { card: '×', text: 'Карты внутри сработают дважды', field: '>...F', program: [{ repeat: ['Ш', 'Ш'] }] },
    8: { card: '?', text: 'Луч впереди? Подними щит.', field: '>!.F', program: ['?', 'Ш', '?', 'Ш', 'Ш'] },
  },
};

function campaignScore(stars) {
  return stars.reduce((total, count) => total + count, 0);
}

const RAID_MAX_STARS = RAID_DATA.levels.reduce((total, level) => total + 1 + (level.bonus?.stars ?? 0), 0);
