const express = require('express');
const router = express.Router();
const milkController = require('../controllers/milkController');

router.post('/', milkController.addMilkRecord);
router.get('/weekly', milkController.getWeeklyMilk);
// New (Place these above any routes with dynamic parameters if you have them)
router.get('/today', milkController.getTodayMilk);
router.post('/today', milkController.saveTodayMilk);
router.get('/monthly-stats', milkController.getMonthlyMilkStats);

module.exports = router;