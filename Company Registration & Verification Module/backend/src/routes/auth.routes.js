const express = require('express');
const router = express.Router();
const { register, login, verifyEmail, verifyMobile } = require('../controllers/auth.controller');

router.post('/register', register);
router.post('/login', login);
router.get('/verify-email', verifyEmail);
router.post('/verify-mobile', verifyMobile);

module.exports = router;
