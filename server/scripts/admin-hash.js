// Pravi vrednosti za .env: hash admin sifre i tajni kljuc za admin token.
// Pokretanje: npm run admin:hash      (sifra se unosi skriveno)
const bcrypt = require('bcrypt');
const crypto = require('crypto');

function pitaj(pitanje) {
  return new Promise((resolve) => {
    process.stdout.write(pitanje);
    const { stdin } = process;
    let unos = '';
    if (stdin.isTTY) stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    const naPodatke = (ch) => {
      for (const c of ch) {
        if (c === '\n' || c === '\r' || c === '\u0004') {
          if (stdin.isTTY) stdin.setRawMode(false);
          stdin.pause();
          stdin.off('data', naPodatke);
          process.stdout.write('\n');
          return resolve(unos);
        }
        if (c === '\u0003') process.exit(1);
        if (c === '\u007f' || c === '\b') unos = unos.slice(0, -1);
        else unos += c;
      }
    };
    stdin.on('data', naPodatke);
  });
}

async function main() {
  const sifra = process.argv[2] ?? (await pitaj('Nova admin sifra (najmanje 12 znakova): '));
  if (sifra.length < 12) {
    console.error('Sifra mora imati najmanje 12 znakova.');
    process.exit(1);
  }
  const hash = await bcrypt.hash(sifra, 12);
  console.log('\nDodaj ove dve linije u server/.env (pa restartuj server):\n');
  console.log(`ADMIN_PASSWORD_HASH='${hash}'`);
  console.log(`ADMIN_JWT_SECRET='${crypto.randomBytes(48).toString('hex')}'`);
}

main();
