const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');

router.get('/treatments', healthController.getTreatments);
router.get('/vaccinations', healthController.getVaccinations);

// NEW ROUTES
router.post('/treatments', healthController.addTreatment);
router.put('/treatments/:id', healthController.updateTreatment);
router.post('/vaccinations', healthController.addVaccination);
router.put('/vaccinations/:id/complete', healthController.completeVaccination);

module.exports = router;