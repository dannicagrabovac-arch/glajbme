const prisma = require('../prisma');
const { sacuvajBase64 } = require('../middleware/upload');

// GET /dogadjaj
async function sviDogadjaji(req, res) {
  const dogadjaji = await prisma.dogadjaj.findMany({ orderBy: { datum: 'asc' } });
  res.json(dogadjaji);
}

// GET /dogadjaj/:id
async function dohvati(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ greska: 'Neispravan id' });

  const dogadjaj = await prisma.dogadjaj.findUnique({ where: { id } });
  if (!dogadjaj) return res.status(404).json({ greska: 'Dogadjaj nije pronadjen' });
  res.json(dogadjaj);
}

// POST /dogadjaj  (multipart: naziv, datum, ruta (JSON string), slika (fajl))
async function kreiraj(req, res) {
  const { naziv, datum } = req.body;
  let { ruta } = req.body;

  if (!naziv || !datum || !ruta) {
    return res.status(400).json({ greska: 'naziv, datum i ruta su obavezni' });
  }
  const datumObj = new Date(datum);
  if (Number.isNaN(datumObj.getTime())) {
    return res.status(400).json({ greska: 'Neispravan datum (koristi ISO format, npr. 2026-05-10T08:00:00Z)' });
  }
  if (typeof ruta === 'string') {
    try {
      ruta = JSON.parse(ruta);
    } catch {
      return res.status(400).json({ greska: 'ruta mora biti validan JSON' });
    }
  }

  const dogadjaj = await prisma.dogadjaj.create({
    data: {
      naziv,
      datum: datumObj,
      ruta,
      slika: req.file ? `/uploads/${req.file.filename}` : undefined,
    },
  });
  res.status(201).json(dogadjaj);
}

// PUT /dogadjaj/:id  (izmena: naziv, datum, ruta i/ili slika; slika kao multipart fajl ili base64 u JSON-u)
async function izmeni(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ greska: 'Neispravan id' });

  const postoji = await prisma.dogadjaj.findUnique({ where: { id } });
  if (!postoji) return res.status(404).json({ greska: 'Dogadjaj nije pronadjen' });

  const { naziv, datum, slikaBase64, slikaTip } = req.body;
  let { ruta } = req.body;

  let datumObj;
  if (datum) {
    datumObj = new Date(datum);
    if (Number.isNaN(datumObj.getTime())) return res.status(400).json({ greska: 'Neispravan datum' });
  }
  if (typeof ruta === 'string') {
    try {
      ruta = JSON.parse(ruta);
    } catch {
      return res.status(400).json({ greska: 'ruta mora biti validan JSON' });
    }
  }

  let slika;
  if (req.file) slika = `/uploads/${req.file.filename}`;
  else if (slikaBase64) slika = `/uploads/${sacuvajBase64(slikaBase64, slikaTip)}`;

  const dogadjaj = await prisma.dogadjaj.update({
    where: { id },
    data: { naziv, datum: datumObj, ruta, slika },
  });
  res.json(dogadjaj);
}

// DELETE /dogadjaj/:id
async function obrisi(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ greska: 'Neispravan id' });

  const postoji = await prisma.dogadjaj.findUnique({ where: { id } });
  if (!postoji) return res.status(404).json({ greska: 'Dogadjaj nije pronadjen' });

  await prisma.dogadjaj.delete({ where: { id } });
  res.status(204).end();
}

module.exports = { sviDogadjaji, dohvati, kreiraj, izmeni, obrisi };
