// backend/src/routes/financeRoutes.js
const express = require('express');
const router = express.Router();
const financeController = require('../controllers/financeController');

// Map the GET request to the getFinanceSummary function
router.get('/summary', financeController.getFinanceSummary);
router.post('/save-report', financeController.saveFinancialReport);

module.exports = router;