const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/verify-otp', authController.verifyOTP);
router.post('/request-reset', authController.requestPasswordReset);
router.post('/confirm-reset', authController.confirmPasswordReset);

module.exports = router;