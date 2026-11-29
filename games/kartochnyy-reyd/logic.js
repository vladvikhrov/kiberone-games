'use strict';

const RAID_LOGIC = (() => {
  const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const key = (x, y) => x + ',' + y;
  const isCommand = card => typeof card === 'string' && card !== '×' && Object.hasOwn(RAID_DATA.cards, card);
  const isRepeat = card => Array.isArray(card?.repeat) && card.repeat.length >= 1 &&
    card.repeat.length <= 3 && card.repeat.every(isCommand);
  const physicalCards = program => program.flatMap(card =>
    typeof card === 'string' ? [card] : ['×', ...card.repeat]);
  const ready = program => program.length > 0 && program.every(card => isCommand(card) || isRepeat(card));

  function readField(field) {
    const rows = field.split('/');
    const width = rows[0].length;
    const tiles = rows.flatMap((row, y) => Array.from(row, (kind, x) => ({ x, y, kind })));
    return { width, height: rows.length, tiles, start: tiles.find(tile => tile.kind === '>') };
  }

  function atStart(board) {
    return {
      x: board.start.x, y: board.start.y, turn: 0, shield: false, signal: null,
      checks: 0, bonus: false, quietDrones: new Set(), openGates: new Set(),
      rescuedDrones: new Set(), collected: new Set(),
    };
  }

  function simulate(level, board, program) {
    let robot = atStart(board);
    const frames = [];
    const initialRoute = [{ x: robot.x, y: robot.y }];
    const expanded = program.flatMap((card, index) => {
      if (isCommand(card)) return [{ card, index }];
      if (!isRepeat(card)) return [{ card: '×', index }];
      return [1, 2].flatMap(pass => card.repeat.map((child, childIndex) =>
        ({ card: child, index, child: childIndex, pass })));
    });
    const tileAt = (x, y) => board.tiles[y * board.width + x];
    const tileAhead = (dx, dy, distance = 1) => {
      const x = robot.x + dx * distance;
      const y = robot.y + dy * distance;
      return x >= 0 && x < board.width && y >= 0 && y < board.height ? tileAt(x, y) : null;
    };
    const blocked = (tile, { landing, shield = false }) => {
      if (!tile) return 'edge';
      if (tile.kind === '#') return 'wall';
      if (tile.kind === 'P' && !shield) return 'patrol';
      if (tile.kind === 'X' && !robot.openGates.has(key(tile.x, tile.y))) return 'gate';
      if (tile.kind === 'T' && !robot.quietDrones.has(key(tile.x, tile.y))) return 'drone';
      if (tile.kind === '!' && !shield) return landing ? 'laser' : 'dashBlocked';
      if (landing && tile.kind === '~') return 'gap';
      return null;
    };

    for (const step of expanded) {
      const { card } = step;
      const [dx, dy] = directions[(robot.turn % 4 + 4) % 4];
      const ahead = tileAhead(dx, dy);
      let target = ahead;
      let error = null;
      let effect = null;
      // Кадр сохраняет собственное состояние. Наборы меняются только при подборе и импульсе.
      robot = { ...robot, signal: null };
      if (card === 'Л' || card === 'П') robot.turn += card === 'П' ? 1 : -1;
      if (card === 'У') robot.shield = true;
      if (card === '?') {
        robot.signal = ahead?.kind === '!' ? 'red' : 'green';
        robot.checks++;
        if (robot.signal === 'red') robot.shield = true;
      }
      if (card === '×') {
        error = 'empty';
        target = robot;
      }
      if (card === 'И') {
        if (ahead?.kind === 'T' && !robot.quietDrones.has(key(ahead.x, ahead.y))) {
          robot.quietDrones = new Set([...robot.quietDrones, key(ahead.x, ahead.y)]);
          effect = { kind: 'pulse', x: ahead.x, y: ahead.y };
        } else if (ahead?.kind === 'X' && !robot.openGates.has(key(ahead.x, ahead.y))) {
          robot.openGates = new Set([...robot.openGates, key(ahead.x, ahead.y)]);
          effect = { kind: 'gate', x: ahead.x, y: ahead.y };
        } else error = level.goal.type === 'rescue' ? 'pulseGate' : 'pulse';
      }
      if (card === 'Ш' || card === 'Р') {
        if (card === 'Р') {
          // Щит защищает клетку приземления. Преграды на промежуточной клетке останавливают рывок.
          error = blocked(ahead, { landing: false });
          if (!error) target = tileAhead(dx, dy, 2);
        }
        error ||= blocked(target, { landing: true, shield: robot.shield });
        robot.shield = false;
        if (!error) {
          robot.x = target.x;
          robot.y = target.y;
          if (initialRoute.length < 3) initialRoute.push({ x: robot.x, y: robot.y });
          const position = key(robot.x, robot.y);
          if (target.kind === 'D' && !robot.rescuedDrones.has(position)) {
            robot.rescuedDrones = new Set([...robot.rescuedDrones, position]);
            effect = { kind: 'rescue', x: robot.x, y: robot.y };
          }
          const isBonus = target.kind === level.bonus?.cell;
          if (target.kind === 'B' || isBonus) {
            if (!robot.collected.has(position)) {
              robot.collected = new Set([...robot.collected, position]);
              robot.bonus ||= isBonus;
              effect = { kind: 'collect', x: robot.x, y: robot.y };
            }
          }
        }
      }
      frames.push({ ...step, robot, effect });
      if (error) return {
        frames, initialRoute, stars: 0,
        error: { ...step, kind: error, cell: target || { x: robot.x, y: robot.y } },
      };
    }

    const missingBattery = board.tiles.find(tile =>
      tile.kind === 'B' && !robot.collected.has(key(tile.x, tile.y)));
    const activeDrone = board.tiles.find(tile =>
      tile.kind === 'T' && !robot.quietDrones.has(key(tile.x, tile.y)));
    const missingDrone = board.tiles.find(tile =>
      tile.kind === 'D' && !robot.rescuedDrones.has(key(tile.x, tile.y)));
    const closedGate = board.tiles.find(tile =>
      tile.kind === 'X' && !robot.openGates.has(key(tile.x, tile.y)));
    const finish = board.tiles.find(tile => tile.kind === 'F');
    let missing = null;
    let kind = null;
    if (['battery', 'batteries'].includes(level.goal.type) && missingBattery) {
      missing = missingBattery;
      kind = 'battery';
    } else if (level.goal.type === 'beacon' && activeDrone) {
      missing = activeDrone;
      kind = 'activeDrone';
    } else if (level.goal.type === 'rescue' && (missingDrone || closedGate)) {
      missing = missingDrone || closedGate;
      kind = missingDrone ? 'rescue' : 'gate';
    } else if (level.goal.type !== 'battery' && (robot.x !== finish.x || robot.y !== finish.y)) {
      missing = finish;
      kind = level.goal.type === 'beacon' ? 'beacon' : 'exit';
    }
    if (missing) return {
      frames, initialRoute, stars: 0,
      error: { kind, index: -1, end: true, cell: missing },
    };

    const bonus = level.bonus;
    const earned = bonus && (bonus.maxCards ? physicalCards(program).length <= bonus.maxCards
      : bonus.checks ? robot.checks >= bonus.checks : robot.bonus);
    return { frames, initialRoute, error: null, stars: 1 + (earned ? bonus.stars : 0) };
  }

  return { readField, atStart, simulate, key, physicalCards, ready };
})();
