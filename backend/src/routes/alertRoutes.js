// backend/src/routes/alertRoutes.js
const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');

// Map the GET request to the getAlerts function
router.get('/', alertController.getAlerts);

module.exports = router;