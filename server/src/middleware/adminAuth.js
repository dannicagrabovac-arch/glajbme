const jwt = require('jsonwebtoken');

const KOLACIC = 'admin_token';
const TRAJANJE_SEKUNDE = 2 * 60 * 60; // 2 sata

function secret() {
  const s = process.env.ADMIN_JWT_SECRET;
  return s && s.length >= 32 ? s : null;
}

function napraviToken() {
  return jwt.sign({ role: 'ADMIN' }, secret(), { expiresIn: TRAJANJE_SEKUNDE, audience: 'glajbme-admin' });
}

function opcijeKolacica() {
  return {
    httpOnly: true, // JavaScript na stranici ne moze da procita token
    sameSite: 'strict', // ne salje se sa tudjih sajtova
    secure: process.env.ADMIN_COOKIE_SECURE === 'true', // ukljuci tek kad se servira preko HTTPS-a
    path: '/api/v1/admin',
  };
}

function postaviKolacic(res) {
  res.cookie(KOLACIC, napraviToken(), { ...opcijeKolacica(), maxAge: TRAJANJE_SEKUNDE * 1000 });
}

function obrisiKolacic(res) {
  res.clearCookie(KOLACIC, opcijeKolacica());
}

// Dozvoljava samo zahteve sa vazecim admin tokenom (iz httpOnly kolacica)
function adminAutentikacija(req, res, next) {
  const token = req.cookies?.[KOLACIC];
  if (!token || !secret()) return res.status(401).json({ greska: 'Niste prijavljeni' });
  try {
    const payload = jwt.verify(token, secret(), { audience: 'glajbme-admin' });
    if (payload.role !== 'ADMIN') throw new Error('uloga');
    next();
  } catch {
    obrisiKolacic(res);
    return res.status(401).json({ greska: 'Sesija je istekla' });
  }
}

// CSRF zastita za izmene: trazi prilagodjeno zaglavlje (tudji sajtovi ga ne mogu poslati bez
// CORS provere, a CORS za admin nije dozvoljen) i JSON telo, i proverava Origin ako postoji.
function csrfZastita(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('x-admin-request') !== '1') return res.status(403).json({ greska: 'Zahtev odbijen' });
  const origin = req.get('origin');
  if (origin) {
    let host;
    try {
      host = new URL(origin).host;
    } catch {
      return res.status(403).json({ greska: 'Zahtev odbijen' });
    }
    if (host !== req.get('host')) return res.status(403).json({ greska: 'Zahtev odbijen' });
  }
  if (req.method !== 'DELETE' && !req.is('application/json')) {
    return res.status(415).json({ greska: 'Ocekuje se JSON' });
  }
  next();
}

module.exports = { adminAutentikacija, csrfZastita, postaviKolacic, obrisiKolacic, secret };
