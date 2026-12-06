// Postavlja sliku dogadjaja iz lokalnog fajla.
// Pokretanje: npm run db:slika -- <id dogadjaja> <putanja do slike>
require('dotenv/config');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const prisma = require('../src/prisma');

const EKSTENZIJE = ['.jpg', '.jpeg', '.png', '.webp'];

async function main() {
  const [idArg, izvor] = process.argv.slice(2);
  const id = Number(idArg);
  if (!Number.isInteger(id) || !izvor) {
    console.error('Upotreba: npm run db:slika -- <id dogadjaja> <putanja do slike>');
    process.exit(1);
  }
  const ekstenzija = path.extname(izvor).toLowerCase();
  if (!EKSTENZIJE.includes(ekstenzija) || !fs.existsSync(izvor)) {
    console.error(`Fajl ne postoji ili nije slika (${EKSTENZIJE.join(', ')}): ${izvor}`);
    process.exit(1);
  }
  const dogadjaj = await prisma.dogadjaj.findUnique({ where: { id } });
  if (!dogadjaj) {
    console.error(`Dogadjaj ${id} ne postoji.`);
    process.exit(1);
  }

  const ime = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ekstenzija}`;
  fs.copyFileSync(izvor, path.join(__dirname, '..', 'uploads', ime));
  await prisma.dogadjaj.update({ where: { id }, data: { slika: `/uploads/${ime}` } });
  console.log(`"${dogadjaj.naziv}" sada ima sliku /uploads/${ime}`);
}

main().finally(() => prisma.$disconnect());
