const prisma = require('../prisma');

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

module.exports = { sviDogadjaji, dohvati };
