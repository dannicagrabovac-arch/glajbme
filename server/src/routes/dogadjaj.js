const { Router } = require('express');
const c = require('../controllers/dogadjaj');
const { autentikacija, samoUloge } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = Router();

router.get('/', c.sviDogadjaji);
router.get('/:id', c.dohvati);
// Kreiranje i brisanje dogadjaja: samo prijavljeni volonteri
router.post('/', autentikacija, samoUloge('VOLONTER'), upload.single('slika'), c.kreiraj);
router.put('/:id', autentikacija, samoUloge('VOLONTER'), upload.single('slika'), c.izmeni);
router.delete('/:id', autentikacija, samoUloge('VOLONTER'), c.obrisi);

module.exports = router;
