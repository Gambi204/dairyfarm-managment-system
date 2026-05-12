// backend/src/routes/cowRoutes.js
const express = require('express');
const router = express.Router();
const cowController = require('../controllers/cowController');

// Map the GET request to the getAllCows function
router.get('/', cowController.getAllCows);

// Map the GET request with an ID parameter to the getCowById function
router.get('/:id', cowController.getCowById);

router.post('/', cowController.addCow);
router.put('/:id/health', cowController.updateCowHealth);

module.exports = router;