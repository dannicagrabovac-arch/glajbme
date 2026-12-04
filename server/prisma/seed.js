// Pocetni dogadjaji sa okvirnim rutama kroz Beograd (primer podataka).
// Pokretanje: npm run db:seed  (ne dodaje nista ako dogadjaji vec postoje)
require('dotenv/config');
const prisma = require('../src/prisma');

const p = (lat, lng) => ({ lat, lng });

const RUTE = {
  maraton: [
    p(44.8143, 20.4378), p(44.8160, 20.4440), p(44.8200, 20.4478), p(44.8231, 20.4500),
    p(44.8195, 20.4560), p(44.8150, 20.4590), p(44.8125, 20.4610), p(44.8070, 20.4640),
    p(44.8020, 20.4662), p(44.7960, 20.4700), p(44.7900, 20.4725), p(44.7860, 20.4735),
    p(44.7890, 20.4620), p(44.7950, 20.4510), p(44.8010, 20.4440), p(44.8060, 20.4390),
    p(44.8100, 20.4350), p(44.8140, 20.4300), p(44.8170, 20.4240), p(44.8130, 20.4180),
    p(44.8090, 20.4230), p(44.8110, 20.4310), p(44.8143, 20.4378),
  ],
  nocna: [
    p(44.8231, 20.4500), p(44.8195, 20.4560), p(44.8150, 20.4590), p(44.8125, 20.4610),
    p(44.8090, 20.4680), p(44.8060, 20.4750), p(44.8090, 20.4800), p(44.8150, 20.4760),
    p(44.8200, 20.4690), p(44.8231, 20.4500),
  ],
  polumaraton: [
    p(44.8143, 20.4378), p(44.8160, 20.4300), p(44.8190, 20.4220), p(44.8150, 20.4150),
    p(44.8090, 20.4130), p(44.8040, 20.4180), p(44.8010, 20.4260), p(44.8050, 20.4340),
    p(44.8100, 20.4370), p(44.8143, 20.4378),
  ],
};

async function main() {
  if ((await prisma.dogadjaj.count()) > 0) {
    console.log('Dogadjaji vec postoje, preskacem seed.');
    return;
  }
  await prisma.dogadjaj.createMany({
    data: [
      { naziv: 'Beogradski maraton', datum: new Date('2027-04-18T09:00:00Z'), ruta: RUTE.maraton },
      { naziv: 'Beogradska nocna trka', datum: new Date('2027-06-12T20:00:00Z'), ruta: RUTE.nocna },
      { naziv: 'Beogradski polumaraton', datum: new Date('2027-11-21T09:00:00Z'), ruta: RUTE.polumaraton },
    ],
  });
  console.log('Dodata 3 dogadjaja.');
}

main().finally(() => prisma.$disconnect());
