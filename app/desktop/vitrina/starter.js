'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { sha256, readPackage } = require('../../shared/package-format');
const pins = require('./starter.json');

// Только встроенные файлы из app.asar. Доверие не распространяется на папку пользователя.
const AUTHOR = 'ce07b8b044d2df0d';
async function starterPackage(file) {
  const name = path.basename(file);
  if (!Object.hasOwn(pins, name)) throw Error('Нет в стартовой библиотеке');
  const bytes = await fs.promises.readFile(file);
  if (sha256(bytes) !== 'sha256:' + pins[name]) throw Error('Файл изменён');
  const pkg = await readPackage(bytes, { trustedKeys: { [AUTHOR]: 'KIBERone' } });
  if (!pkg.trust.trusted) throw Error('Неизвестная подпись');
  return pkg;
}

async function addStarter(catalog, dir, appVersion) {
  const { loadCatalog } = require('./catalog');
  const built = await loadCatalog(dir, { appVersion, starter: true });
  for (const g of built.games) {
    if (!catalog.games.some(item => item.id === g.id)) catalog.games.push(g);
  }
  for (const [hash, cover] of built.covers) catalog.covers.set(hash, cover);
  catalog.games.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  catalog.skipped.push(...built.skipped);
  if (catalog.games.length) catalog.missing = false;
}

module.exports = { starterPackage, addStarter, AUTHOR };
