'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { loadCatalog } = require('../desktop/vitrina/catalog');
const { addStarter, starterPackage } = require('../desktop/vitrina/starter');
const pins = require('../desktop/vitrina/starter.json');
const config = require('../package.json');
const dir = path.join(__dirname, '../../kibgames');
test('Установщик содержит все подписанные игры стартовой витрины', async () => {
  const files = config.build.files.find((f) => f.to === 'starter');
  assert.deepEqual(files.filter, Object.keys(pins));
  const catalog = await loadCatalog(path.join(dir, 'empty'), { appVersion: config.version });
  await addStarter(catalog, dir, config.version);
  assert.equal(catalog.games.length, 12);
  assert.equal(catalog.skipped.length, 0);
  assert(catalog.games.every((g) => g.starter && g.state === 'ready'));
  for (const group of ['junior', 'middle', 'senior'])
    assert(catalog.games.some((g) => g.groups.includes(group)));
  assert.equal(catalog.games.find((g) => g.id === 'novogodniy-pk').version, '3.1.0');
  assert(catalog.games.some((g) => g.modes.length > 1));
  assert.equal(config.build.nsis.deleteAppDataOnUninstall, false);
});
test('Файл с подменённым содержимым не получает доверия стартовой витрины', async () => {
  const tmp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'k1-market-'));
  const file = path.join(tmp, Object.keys(pins)[0]);
  fs.writeFileSync(file, 'broken');
  await assert.rejects(starterPackage(file), /изменён/);
  await assert.rejects(starterPackage(path.join(dir, 'novogodniy-pk-3.0.0.kibgames')), /Нет в стартовой/);
});
