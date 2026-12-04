const jwt = require('jsonwebtoken');

// Proverava "Authorization: Bearer <token>" i postavlja req.korisnik = { id, uloga }
function autentikacija(req, res, next) {
  const header = req.headers.authorization || '';
  const [tip, token] = header.split(' ');
  if (tip !== 'Bearer' || !token) {
    return res.status(401).json({ greska: 'Nedostaje token' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.korisnik = { id: payload.id, uloga: payload.uloga };
    next();
  } catch {
    return res.status(401).json({ greska: 'Neispravan ili istekao token' });
  }
}

// Dozvoljava pristup samo navedenim ulogama
function samoUloge(...uloge) {
  return (req, res, next) => {
    if (!uloge.includes(req.korisnik?.uloga)) {
      return res.status(403).json({ greska: 'Nemate dozvolu' });
    }
    next();
  };
}

module.exports = { autentikacija, samoUloge };
