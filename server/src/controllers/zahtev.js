const prisma = require('../prisma');

const ZAHTEV_SELECT = {
  id: true,
  dogadjajId: true,
  lat: true,
  lng: true,
  kilometar: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  korisnik: { select: { id: true, naziv: true, slika: true, telefon: true } },
  poruke: {
    orderBy: { createdAt: 'asc' },
    select: {
      id: true, tekst: true, createdAt: true,
      autor: { select: { id: true, naziv: true } },
    },
  },
};

function idIzParametra(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ greska: 'Neispravan id' });
    return null;
  }
  return id;
}

// POST /zahtev  { dogadjajId, lat, lng, kilometar? }  (maratonac trazi pomoc)
// Maratonac ima najvise jedan aktivan zahtev po dogadjaju: ponovni poziv azurira lokaciju.
async function kreiraj(req, res) {
  const dogadjajId = Number(req.body.dogadjajId);
  const lat = Number(req.body.lat);
  const lng = Number(req.body.lng);
  const kilometar = req.body.kilometar == null ? null : Number(req.body.kilometar);

  if (!Number.isInteger(dogadjajId) || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return res.status(400).json({ greska: 'dogadjajId, lat i lng su obavezni' });
  }
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return res.status(400).json({ greska: 'Neispravne koordinate' });
  }
  if (!(await prisma.dogadjaj.findUnique({ where: { id: dogadjajId } }))) {
    return res.status(404).json({ greska: 'Dogadjaj nije pronadjen' });
  }

  const aktivan = await prisma.zahtevZaPomoc.findFirst({
    where: { korisnikId: req.korisnik.id, dogadjajId, status: { not: 'OTKAZAN' } },
  });
  const podaci = { lat, lng, kilometar: Number.isFinite(kilometar) ? kilometar : null };

  const zahtev = aktivan
    ? await prisma.zahtevZaPomoc.update({ where: { id: aktivan.id }, data: podaci, select: ZAHTEV_SELECT })
    : await prisma.zahtevZaPomoc.create({
        data: { ...podaci, korisnikId: req.korisnik.id, dogadjajId },
        select: ZAHTEV_SELECT,
      });
  res.status(aktivan ? 200 : 201).json(zahtev);
}

// GET /zahtev/moj?dogadjajId=  (maratonac: svoj aktivan zahtev ili null)
async function moj(req, res) {
  const dogadjajId = Number(req.query.dogadjajId);
  if (!Number.isInteger(dogadjajId)) return res.status(400).json({ greska: 'dogadjajId je obavezan' });

  const zahtev = await prisma.zahtevZaPomoc.findFirst({
    where: { korisnikId: req.korisnik.id, dogadjajId, status: { not: 'OTKAZAN' } },
    orderBy: { createdAt: 'desc' },
    select: ZAHTEV_SELECT,
  });
  res.json(zahtev);
}

// GET /zahtev?dogadjajId=  (volonter: svi neotkazani zahtevi na dogadjaju)
async function lista(req, res) {
  const dogadjajId = Number(req.query.dogadjajId);
  if (!Number.isInteger(dogadjajId)) return res.status(400).json({ greska: 'dogadjajId je obavezan' });

  const zahtevi = await prisma.zahtevZaPomoc.findMany({
    where: { dogadjajId, status: { not: 'OTKAZAN' } },
    orderBy: { createdAt: 'desc' },
    select: ZAHTEV_SELECT,
  });
  res.json(zahtevi);
}

// POST /zahtev/:id/poruka  { tekst }  (volonter salje obavestenje maratoncu)
async function posaljiPoruku(req, res) {
  const id = idIzParametra(req, res);
  if (id === null) return;
  const tekst = String(req.body.tekst || '').trim();
  if (!tekst) return res.status(400).json({ greska: 'tekst je obavezan' });
  if (tekst.length > 500) return res.status(400).json({ greska: 'tekst je predug (najvise 500 znakova)' });

  const zahtev = await prisma.zahtevZaPomoc.findUnique({ where: { id } });
  if (!zahtev) return res.status(404).json({ greska: 'Zahtev nije pronadjen' });
  if (zahtev.status === 'OTKAZAN') return res.status(409).json({ greska: 'Zahtev je otkazan' });

  await prisma.poruka.create({ data: { zahtevId: id, autorId: req.korisnik.id, tekst } });
  const azuriran = await prisma.zahtevZaPomoc.update({
    where: { id },
    data: { status: 'POSLATO' },
    select: ZAHTEV_SELECT,
  });
  res.status(201).json(azuriran);
}

// DELETE /zahtev/:id  (maratonac otkazuje svoj zahtev)
async function otkazi(req, res) {
  const id = idIzParametra(req, res);
  if (id === null) return;

  const zahtev = await prisma.zahtevZaPomoc.findUnique({ where: { id } });
  if (!zahtev) return res.status(404).json({ greska: 'Zahtev nije pronadjen' });
  if (zahtev.korisnikId !== req.korisnik.id) {
    return res.status(403).json({ greska: 'Mozete otkazati samo svoj zahtev' });
  }

  await prisma.zahtevZaPomoc.update({ where: { id }, data: { status: 'OTKAZAN' } });
  res.status(204).end();
}

module.exports = { kreiraj, moj, lista, posaljiPoruku, otkazi };
