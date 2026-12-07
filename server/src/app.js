require('dotenv/config');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const multer = require('multer');

const korisnikRouter = require('./routes/korisnik');
const dogadjajRouter = require('./routes/dogadjaj');
const zahtevRouter = require('./routes/zahtev');
const adminRouter = require('./routes/admin');
const { adminConfig } = require('./adminConfig');

const app = express();
const port = process.env.PORT || 8080;

app.disable('x-powered-by');
// Zaglavlja bezbednosti. HSTS i "upgrade-insecure-requests" su iskljuceni jer server radi i preko HTTP-a.
app.use(
  helmet({
    hsts: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // slike iz /uploads ucitava i mobilna aplikacija
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"], // mapa postavlja stilove na elemente
        imgSrc: ["'self'", 'data:', 'blob:', 'https://tiles.openfreemap.org'],
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'", 'https://tiles.openfreemap.org'], // OpenFreeMap: stil, pločice, fontovi
        workerSrc: ["'self'", 'blob:'], // MapLibre radi u radnoj niti
        childSrc: ["'self'", 'blob:'],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
        formAction: ["'self'"],
      },
    },
  }),
);
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Admin panel (React, build u admin-dist). SPA: sve ispod /admin vraca index.html
const adminDist = path.join(__dirname, '..', 'admin-dist');
app.use('/admin', express.static(adminDist, { index: false }));
app.get(/^\/admin(\/.*)?$/, (req, res) => {
  res.sendFile(path.join(adminDist, 'index.html'), (err) => {
    if (err) res.status(503).type('text').send('Admin panel nije izgradjen. Pokreni: npm run admin:build');
  });
});

app.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/v1/korisnik', korisnikRouter);
app.use('/api/v1/dogadjaj', dogadjajRouter);
app.use('/api/v1/zahtev', zahtevRouter);
app.use('/api/v1/admin', adminRouter);

app.use((req, res) => {
  res.status(404).json({ greska: 'Ruta ne postoji' });
});

// Express 5 automatski prosledjuje greske iz async handlera ovde
app.use((err, req, res, next) => {
  if (err.status === 400) return res.status(400).json({ greska: err.message });
  if (err.type === 'entity.too.large') return res.status(413).json({ greska: 'Slika je prevelika' });
  if (err instanceof multer.MulterError || err.message === 'Dozvoljene su samo slike') {
    return res.status(400).json({ greska: err.message });
  }
  console.error(err);
  res.status(500).json({ greska: 'Greska na serveru' });
});

const admin = adminConfig();
if (admin.problem) console.warn(`[admin] panel je iskljucen: ${admin.problem}`);
else console.log('[admin] panel je aktivan na /admin');

app.listen(port, () => {
  console.log(`Server radi na http://localhost:${port}`);
});
