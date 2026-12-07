const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const c = require('../controllers/admin');
const { adminAutentikacija, csrfZastita } = require('../middleware/adminAuth');

const router = Router();

// Zastita od pogadjanja sifre: 5 neuspelih pokusaja na 15 minuta po IP adresi
const ogranicenjePrijave = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { greska: 'Previše pokušaja. Pokušaj ponovo za 15 minuta.' },
});

router.use(csrfZastita);
router.post('/login', ogranicenjePrijave, c.prijava);
router.post('/logout', c.odjava);

router.use(adminAutentikacija);
router.get('/me', c.ja);

router.get('/volonteri', c.listaVolontera);
router.post('/volonteri', c.dodajVolontera);
router.put('/volonteri/:id', c.izmeniVolontera);
router.delete('/volonteri/:id', c.obrisiVolontera);

router.get('/dogadjaji', c.listaDogadjaja);
router.get('/dogadjaji/:id', c.jedanDogadjaj);
router.post('/dogadjaji', c.dodajDogadjaj);
router.put('/dogadjaji/:id', c.izmeniDogadjaj);
router.delete('/dogadjaji/:id', c.obrisiDogadjaj);

module.exports = router;
