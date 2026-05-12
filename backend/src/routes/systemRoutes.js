const express = require('express');
const router = express.Router();
const { getSystemStats } = require('../controllers/systemController');

router.get('/stats', getSystemStats);

module.exports = router;