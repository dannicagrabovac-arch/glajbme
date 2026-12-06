const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma');
const { sacuvajBase64 } = require('../middleware/upload');

const ULOGE = ['MARATONAC', 'VOLONTER'];

// Nikad ne vracamo lozinku klijentu. Telefon vidi samo vlasnik naloga.
const javnaPolja = {
  id: true, naziv: true, email: true, uloga: true, slika: true, createdAt: true, updatedAt: true,
};
const svojaPolja = { ...javnaPolja, telefon: true };

function napraviToken(korisnik) {
  return jwt.sign(
    { id: korisnik.id, uloga: korisnik.uloga },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  );
}

// Slika stize ili kao multipart fajl (req.file) ili kao base64 u JSON telu (slikaBase64)
function putanjaSlike(req) {
  if (req.file) return `/uploads/${req.file.filename}`;
  if (req.body.slikaBase64) {
    return `/uploads/${sacuvajBase64(req.body.slikaBase64, req.body.slikaTip)}`;
  }
  return undefined;
}

// GET /korisnik/:id
async function dohvati(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ greska: 'Neispravan id' });

  const korisnik = await prisma.korisnik.findUnique({ where: { id }, select: javnaPolja });
  if (!korisnik) return res.status(404).json({ greska: 'Korisnik nije pronadjen' });
  res.json(korisnik);
}

// POST /korisnik  (registracija, opciono sa slikom)
async function registracija(req, res) {
  const { naziv, email, lozinka, uloga, telefon } = req.body;
  if (!naziv || !email || !lozinka) {
    return res.status(400).json({ greska: 'naziv, email i lozinka su obavezni' });
  }
  if (uloga && !ULOGE.includes(uloga)) {
    return res.status(400).json({ greska: `uloga mora biti jedna od: ${ULOGE.join(', ')}` });
  }

  const postoji = await prisma.korisnik.findUnique({ where: { email } });
  if (postoji) return res.status(409).json({ greska: 'Email je vec zauzet' });

  const korisnik = await prisma.korisnik.create({
    data: {
      naziv,
      email,
      lozinka: await bcrypt.hash(lozinka, 10),
      uloga,
      telefon: telefon || undefined,
      slika: putanjaSlike(req),
    },
    select: svojaPolja,
  });

  res.status(201).json({ korisnik, token: napraviToken(korisnik) });
}

// POST /korisnik/login
async function prijava(req, res) {
  const { email, lozinka } = req.body;
  if (!email || !lozinka) {
    return res.status(400).json({ greska: 'email i lozinka su obavezni' });
  }

  const korisnik = await prisma.korisnik.findUnique({ where: { email } });
  if (!korisnik || !(await bcrypt.compare(lozinka, korisnik.lozinka))) {
    return res.status(401).json({ greska: 'Pogresan email ili lozinka' });
  }

  const { lozinka: _, ...javni } = korisnik;
  res.json({ korisnik: javni, token: napraviToken(korisnik) });
}

// GET /korisnik/me
async function ja(req, res) {
  const korisnik = await prisma.korisnik.findUnique({
    where: { id: req.korisnik.id },
    select: svojaPolja,
  });
  if (!korisnik) return res.status(404).json({ greska: 'Korisnik nije pronadjen' });
  res.json(korisnik);
}

// PUT /korisnik  (izmena prijavljenog korisnika: podaci + slika)
async function izmeni(req, res) {
  const { naziv, email, lozinka, uloga, telefon } = req.body;
  if (uloga && !ULOGE.includes(uloga)) {
    return res.status(400).json({ greska: `uloga mora biti jedna od: ${ULOGE.join(', ')}` });
  }

  if (email) {
    const zauzet = await prisma.korisnik.findFirst({
      where: { email, NOT: { id: req.korisnik.id } },
    });
    if (zauzet) return res.status(409).json({ greska: 'Email je vec zauzet' });
  }

  const korisnik = await prisma.korisnik.update({
    where: { id: req.korisnik.id },
    data: {
      naziv,
      email,
      uloga,
      telefon,
      lozinka: lozinka ? await bcrypt.hash(lozinka, 10) : undefined,
      slika: putanjaSlike(req),
    },
    select: svojaPolja,
  });

  res.json(korisnik);
}

// DELETE /korisnik/:id  (korisnik moze da obrise samo svoj nalog)
async function obrisi(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ greska: 'Neispravan id' });
  if (id !== req.korisnik.id) return res.status(403).json({ greska: 'Mozete obrisati samo svoj nalog' });

  await prisma.korisnik.delete({ where: { id } });
  res.status(204).end();
}

module.exports = { dohvati, registracija, prijava, ja, izmeni, obrisi };
