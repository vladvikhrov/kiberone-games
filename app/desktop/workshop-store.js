'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const hash = (text) => createHash('sha256').update(text).digest('hex');
const LIMIT = 65536;
function validate(text) {
  if (typeof text !== 'string' || Buffer.byteLength(text) > LIMIT) throw Error('Размер');
  const s = JSON.parse(text);
  if (
    !['slots', 'given', 'delays'].every((k) => Array.isArray(s[k]) && s[k].length === 3) ||
    !['owned', 'queue', 'loot', 'card'].every((k) => Array.isArray(s[k])) ||
    !['coins', 'xp', 'total', 'pc'].every((k) => Number.isSafeInteger(s[k]) && s[k] >= 0) ||
    !(s.work === null || (Array.isArray(s.work?.steps) && Number.isInteger(s.work.index)))
  )
    throw Error('Данные');
  return s;
}
function workshopStore(root, pkg, slot, io = fs) {
  const { id, version } = pkg.manifest;
  if (
    !pkg.trust.trusted ||
    id !== 'novogodniy-pk' ||
    !/^3\.\d+\.\d+$/.test(version) ||
    ![1, 2, 3].includes(slot)
  )
    throw Error('Нет доступа');
  const owner = hash(JSON.stringify([id, pkg.trust.keyId, slot]));
  const dir = path.join(root, 'saves', owner);
  const file = path.join(dir, 'workshop.json');
  function atomic(target, bytes) {
    const temp = target + '.' + randomUUID();
    try {
      io.writeFileSync(temp, bytes, { flag: 'wx', mode: 0o600, flush: true });
      io.renameSync(temp, target);
    } finally {
      io.rmSync(temp, { force: true });
    }
  }
  function read(target) {
    if (!io.existsSync(target)) return null;
    if (io.statSync(target).size > LIMIT * 3) throw Error('Размер');
    const raw = io.readFileSync(target, 'utf8');
    const record = JSON.parse(raw);
    if (
      record.schema !== 1 ||
      record.owner !== owner ||
      record.digest !== hash(record.text) ||
      !/^3\.\d+\.\d+$/.test(record.version)
    )
      throw Error('Формат');
    validate(record.text);
    return { raw, text: record.text };
  }
  function load() {
    try {
      const current = read(file);
      if (current) return current.text;
    } catch (err) {
      // Не затираем неизвестный формат. Восстановление только по явной команде.
      throw Error('Слот не читается. Проверьте копию workshop.json.bak');
    }
    return null;
  }
  function write(text) {
    validate(text);
    io.mkdirSync(dir, { recursive: true, mode: 0o700 });
    const old = read(file);
    if (old?.text === text) return;
    if (old) atomic(file + '.bak', old.raw);
    atomic(file, JSON.stringify({ schema: 1, owner, version, text, digest: hash(text) }));
  }
  return { file, load, write, belongsTo: (candidate) => candidate === pkg };
}
module.exports = { workshopStore };
