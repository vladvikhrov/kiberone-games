const fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto');
const { pack, keygen } = require('../app/kibpack/pack');
const { createSchoolKey } = require('../app/desktop/tutor/school-key');
const { createLibrary } = require('../app/desktop/tutor/library');
const { verifyCatalog } = require('../app/shared/catalog');
const { readPackage, keyId, sha256 } = require('../app/shared/package-format');

// Одноразовая школа. Стабильный тестовый автор нужен для продолжения между уроками.
module.exports = async function prepare(root) {
  const author = path.join(root, 'lab.key.pem');
  if (!fs.existsSync(author)) keygen('lab', root);
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'k1-school-'));
  const key = createSchoolKey(dir);
  const password = crypto.randomUUID();
  await key.create({ name: 'Учебный стенд', password, again: password });
  const lib = createLibrary(dir, { key, appVersion: '1.2.0' });
  const { target, manifest } = await pack(path.resolve(__dirname, '../games/novogodniy-pk'), {
    key: author,
    out: path.join(dir, 'sample.kibgames'),
  });
  const check = await lib.inspect(target);
  if (check.authorKey !== keyId(manifest.publicKey)) throw Error('Автор');
  await lib.publish(check.token, { confirmUnknown: true, trustName: 'Лаборатория' });
  await lib.setLesson(check.id, true);
  const catalog = verifyCatalog(fs.readFileSync(lib.catalogPath), { schoolKey: key.publicKey() });
  const game = catalog.games[0];
  const file = lib.blobPath(game.sha256);
  if (sha256(fs.readFileSync(file)) !== 'sha256:' + game.sha256) throw Error('Каталог');
  const pkg = await readPackage(file, { trustedKeys: { [game.authorKey]: 'Лаборатория' } });
  if (!pkg.trust.trusted || game.id !== pkg.manifest.id || game.version !== pkg.manifest.version)
    throw Error('Пакет');
  return pkg;
};
