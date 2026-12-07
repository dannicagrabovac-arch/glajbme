const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Dozvoljene su samo slike'));
    }
    cb(null, true);
  },
});

const EKSTENZIJE = { 'image/jpeg': '.jpg', 'image/jpg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/heic': '.heic' };

// Cuva sliku poslatu kao base64 (JSON) i vraca ime fajla. Baca gresku ako je neispravna.
function sacuvajBase64(base64, mime = 'image/jpeg') {
  const ekstenzija = EKSTENZIJE[mime];
  if (!ekstenzija) throw Object.assign(new Error('Dozvoljene su samo slike'), { status: 400 });
  const bafer = Buffer.from(String(base64).replace(/^data:[^,]+,/, ''), 'base64');
  if (bafer.length === 0 || bafer.length > 5 * 1024 * 1024) {
    throw Object.assign(new Error('Slika mora biti manja od 5 MB'), { status: 400 });
  }
  const ime = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ekstenzija}`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'uploads', ime), bafer);
  return ime;
}

// Brise ranije otpremljenu sliku (samo unutar uploads foldera)
function obrisiSliku(putanja) {
  if (typeof putanja !== 'string' || !putanja.startsWith('/uploads/')) return;
  const ime = path.basename(putanja);
  fs.rm(path.join(__dirname, '..', '..', 'uploads', ime), { force: true }, () => {});
}

module.exports = upload;
module.exports.sacuvajBase64 = sacuvajBase64;
module.exports.obrisiSliku = obrisiSliku;
