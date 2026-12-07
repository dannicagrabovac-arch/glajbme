const bcrypt = require('bcrypt');
const { z } = require('zod');
const prisma = require('../prisma');
const { sacuvajBase64, obrisiSliku } = require('../middleware/upload');
const { postaviKolacic, obrisiKolacic, secret } = require('../middleware/adminAuth');
const { adminConfig } = require('../adminConfig');

const pauza = (ms) => new Promise((r) => setTimeout(r, ms));

const poljaVolontera = { id: true, naziv: true, email: true, telefon: true, slika: true, createdAt: true };

// ---------- Prijava ----------
async function prijava(req, res) {
  const { hash } = adminConfig();
  if (!hash || !secret()) {
    return res.status(503).json({ greska: 'Admin nije podešen na serveru' });
  }
  const sifra = typeof req.body?.sifra === 'string' ? req.body.sifra : '';
  const ok = sifra.length > 0 && sifra.length <= 200 && (await bcrypt.compare(sifra, hash));
  if (!ok) {
    await pauza(500);
    console.warn(`[admin] neuspesna prijava sa ${req.ip}`);
    return res.status(401).json({ greska: 'Pogrešna šifra' });
  }
  postaviKolacic(res);
  console.log(`[admin] prijava sa ${req.ip}`);
  res.json({ ok: true });
}

function odjava(req, res) {
  obrisiKolacic(res);
  res.json({ ok: true });
}

function ja(req, res) {
  res.json({ ok: true });
}

// ---------- Validacija ----------
const telefon = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()/-]{6,20}$/, 'Neispravan telefon')
  .or(z.literal(''));

const volonterSema = z.object({
  naziv: z.string().trim().min(2, 'Ime je prekratko').max(80),
  email: z.string().trim().toLowerCase().email('Neispravan email').max(120),
  lozinka: z.string().min(8, 'Šifra mora imati najmanje 8 znakova').max(100),
  telefon: telefon.optional(),
});

const tacka = z.object({
  lat: z.number('Neispravna koordinata').finite().min(-90, 'Neispravna koordinata').max(90, 'Neispravna koordinata'),
  lng: z.number('Neispravna koordinata').finite().min(-180, 'Neispravna koordinata').max(180, 'Neispravna koordinata'),
});

const datum = z.string().refine((v) => !Number.isNaN(new Date(v).getTime()), 'Neispravan datum');

const dogadjajSema = z.object({
  naziv: z.string().trim().min(2, 'Naziv je prekratak').max(120),
  datum,
  ruta: z.array(tacka, 'Neispravna ruta').min(2, 'Ruta mora imati najmanje 2 tačke').max(5000),
  slikaBase64: z.string().max(8_000_000).optional(),
  slikaTip: z.string().max(40).optional(),
});

function proveri(sema, telo, res) {
  const r = sema.safeParse(telo);
  if (!r.success) {
    res.status(400).json({ greska: r.error.issues[0]?.message ?? 'Neispravni podaci' });
    return null;
  }
  return r.data;
}

function idIzZahteva(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ greska: 'Neispravan id' });
    return null;
  }
  return id;
}

function greskaBaze(e, res) {
  if (e?.code === 'P2002') return res.status(409).json({ greska: 'Email je već zauzet' });
  if (e?.code === 'P2025') return res.status(404).json({ greska: 'Nije pronađeno' });
  throw e;
}

// ---------- Volonteri ----------
async function listaVolontera(req, res) {
  const lista = await prisma.korisnik.findMany({
    where: { uloga: 'VOLONTER' },
    select: poljaVolontera,
    orderBy: { naziv: 'asc' },
  });
  res.json(lista);
}

async function dodajVolontera(req, res) {
  const p = proveri(volonterSema, req.body, res);
  if (!p) return;
  try {
    const v = await prisma.korisnik.create({
      data: {
        naziv: p.naziv,
        email: p.email,
        lozinka: await bcrypt.hash(p.lozinka, 10),
        telefon: p.telefon || undefined,
        uloga: 'VOLONTER',
      },
      select: poljaVolontera,
    });
    res.status(201).json(v);
  } catch (e) {
    greskaBaze(e, res);
  }
}

async function izmeniVolontera(req, res) {
  const id = idIzZahteva(req, res);
  if (!id) return;
  const p = proveri(volonterSema.partial().extend({ lozinka: volonterSema.shape.lozinka.optional().or(z.literal('')) }), req.body, res);
  if (!p) return;
  try {
    const postoji = await prisma.korisnik.findFirst({ where: { id, uloga: 'VOLONTER' } });
    if (!postoji) return res.status(404).json({ greska: 'Volonter nije pronađen' });
    const v = await prisma.korisnik.update({
      where: { id },
      data: {
        naziv: p.naziv,
        email: p.email,
        telefon: p.telefon === undefined ? undefined : p.telefon || null,
        lozinka: p.lozinka ? await bcrypt.hash(p.lozinka, 10) : undefined,
      },
      select: poljaVolontera,
    });
    res.json(v);
  } catch (e) {
    greskaBaze(e, res);
  }
}

async function obrisiVolontera(req, res) {
  const id = idIzZahteva(req, res);
  if (!id) return;
  const r = await prisma.korisnik.deleteMany({ where: { id, uloga: 'VOLONTER' } });
  if (r.count === 0) return res.status(404).json({ greska: 'Volonter nije pronađen' });
  res.status(204).end();
}

// ---------- Dogadjaji ----------
async function listaDogadjaja(req, res) {
  res.json(await prisma.dogadjaj.findMany({ orderBy: { datum: 'asc' } }));
}

async function jedanDogadjaj(req, res) {
  const id = idIzZahteva(req, res);
  if (!id) return;
  const d = await prisma.dogadjaj.findUnique({ where: { id } });
  if (!d) return res.status(404).json({ greska: 'Događaj nije pronađen' });
  res.json(d);
}

function slikaIzTela(p, res) {
  if (!p.slikaBase64) return undefined;
  try {
    return `/uploads/${sacuvajBase64(p.slikaBase64, p.slikaTip)}`;
  } catch (e) {
    res.status(e.status ?? 400).json({ greska: e.message });
    return null;
  }
}

async function dodajDogadjaj(req, res) {
  const p = proveri(dogadjajSema, req.body, res);
  if (!p) return;
  const slika = slikaIzTela(p, res);
  if (slika === null) return;
  const d = await prisma.dogadjaj.create({
    data: { naziv: p.naziv, datum: new Date(p.datum), ruta: p.ruta, slika },
  });
  res.status(201).json(d);
}

async function izmeniDogadjaj(req, res) {
  const id = idIzZahteva(req, res);
  if (!id) return;
  const p = proveri(dogadjajSema.partial(), req.body, res);
  if (!p) return;
  const staro = await prisma.dogadjaj.findUnique({ where: { id } });
  if (!staro) return res.status(404).json({ greska: 'Događaj nije pronađen' });
  const slika = slikaIzTela(p, res);
  if (slika === null) return;
  const d = await prisma.dogadjaj.update({
    where: { id },
    data: { naziv: p.naziv, datum: p.datum ? new Date(p.datum) : undefined, ruta: p.ruta, slika },
  });
  if (slika && staro.slika) obrisiSliku(staro.slika);
  res.json(d);
}

async function obrisiDogadjaj(req, res) {
  const id = idIzZahteva(req, res);
  if (!id) return;
  const staro = await prisma.dogadjaj.findUnique({ where: { id } });
  if (!staro) return res.status(404).json({ greska: 'Događaj nije pronađen' });
  await prisma.dogadjaj.delete({ where: { id } });
  if (staro.slika) obrisiSliku(staro.slika);
  res.status(204).end();
}

module.exports = {
  prijava, odjava, ja,
  listaVolontera, dodajVolontera, izmeniVolontera, obrisiVolontera,
  listaDogadjaja, jedanDogadjaj, dodajDogadjaj, izmeniDogadjaj, obrisiDogadjaj,
};
