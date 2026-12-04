const { Router } = require('express');
const c = require('../controllers/zahtev');
const { autentikacija, samoUloge } = require('../middleware/auth');

const router = Router();

router.use(autentikacija);

// Maratonac
router.post('/', samoUloge('MARATONAC'), c.kreiraj);
router.get('/moj', samoUloge('MARATONAC'), c.moj);
router.delete('/:id', samoUloge('MARATONAC'), c.otkazi);

// Volonter
router.get('/', samoUloge('VOLONTER'), c.lista);
router.post('/:id/poruka', samoUloge('VOLONTER'), c.posaljiPoruku);

module.exports = router;
