const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.get('/manager', dashboardController.getManagerStats);
// @route   GET /api/dashboard/stats
// @desc    Get live metrics for the Manager Dashboard (Revenue, Tasks, 6-Month Chart)
router.get('/stats', dashboardController.getDashboardStats);

// @route   GET /api/dashboard/monthly-milk
// @desc    Get the total milk yield for the current month (For the Reports Calculator)
router.get('/monthly-milk', dashboardController.getMonthlyMilkTotal);

module.exports = router;