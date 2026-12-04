const { Router } = require('express');
const c = require('../controllers/korisnik');
const { autentikacija } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = Router();

router.post('/', upload.single('slika'), c.registracija);
router.post('/login', c.prijava);
router.get('/me', autentikacija, c.ja);
router.put('/', autentikacija, upload.single('slika'), c.izmeni);
router.get('/:id', c.dohvati);
router.delete('/:id', autentikacija, c.obrisi);

module.exports = router;
