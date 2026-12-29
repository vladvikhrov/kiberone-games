// PIN действует одно занятие. На диск попадает только соль и результат scrypt.
const { randomBytes, scryptSync, timingSafeEqual } = require('node:crypto');
const valid = (value) => typeof value === 'string' && /^[0-9]{4,8}$/.test(value);
function createPin(value) {
  if (!valid(value)) return null;
  const salt = randomBytes(16).toString('hex');
  return { salt, digest: scryptSync(value, salt, 32).toString('hex') };
}
function accepts(pin, value) {
  if (!valid(value) || !pin) return false;
  return timingSafeEqual(scryptSync(value, pin.salt, 32), Buffer.from(pin.digest, 'hex'));
}
module.exports = { createPin, accepts };
