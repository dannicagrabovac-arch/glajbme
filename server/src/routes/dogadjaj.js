const { Router } = require('express');
const c = require('../controllers/dogadjaj');

const router = Router();

// Javno za aplikaciju: samo citanje. Dogadjaje pravi, menja i brise iskljucivo admin (/api/v1/admin).
router.get('/', c.sviDogadjaji);
router.get('/:id', c.dohvati);

module.exports = router;
