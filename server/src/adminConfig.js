const bcrypt = require('bcrypt');
const crypto = require('crypto');

let kes = null;

/**
 * Podesavanje admin panela iz okruzenja. Podrzava dva nacina:
 *  - ADMIN_PASSWORD_HASH (bcrypt hash, npr. iz "npm run admin:hash") ili
 *  - ADMIN_PASSWORD (obicna sifra, npr. u Docker-u); hash se pravi pri pokretanju i ne cuva se.
 * Kljuc za admin token je ADMIN_JWT_SECRET ili se izvodi iz JWT_SECRET.
 */
function adminConfig() {
  if (kes) return kes;

  let hash = process.env.ADMIN_PASSWORD_HASH || null;
  const sifra = process.env.ADMIN_PASSWORD;
  let problem = null;

  if (!hash && sifra) {
    if (sifra.length < 12) problem = 'ADMIN_PASSWORD mora imati najmanje 12 znakova';
    else hash = bcrypt.hashSync(sifra, 12);
  } else if (!hash) {
    problem = 'nije postavljen ADMIN_PASSWORD (ni ADMIN_PASSWORD_HASH)';
  }

  let tajna = process.env.ADMIN_JWT_SECRET || null;
  if (!tajna && process.env.JWT_SECRET) {
    tajna = crypto.createHash('sha256').update(`glajbme-admin:${process.env.JWT_SECRET}`).digest('hex');
  }
  if (!tajna || tajna.length < 32) {
    tajna = null;
    problem ??= 'nije postavljen ADMIN_JWT_SECRET (ni JWT_SECRET)';
  }

  kes = { hash: problem ? null : hash, tajna: problem ? null : tajna, problem };
  return kes;
}

module.exports = { adminConfig };
