require('dotenv/config');
const path = require('path');
const express = require('express');
const cors = require('cors');
const multer = require('multer');

const korisnikRouter = require('./routes/korisnik');
const dogadjajRouter = require('./routes/dogadjaj');
const zahtevRouter = require('./routes/zahtev');

const app = express();
const port = process.env.PORT || 8080;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/v1/korisnik', korisnikRouter);
app.use('/api/v1/dogadjaj', dogadjajRouter);
app.use('/api/v1/zahtev', zahtevRouter);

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

app.listen(port, () => {
  console.log(`Server radi na http://localhost:${port}`);
});
