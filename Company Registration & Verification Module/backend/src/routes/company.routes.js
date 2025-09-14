const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth.middleware');
const { createProfile, getProfile, updateProfile, uploadLogo, uploadBanner } = require('../controllers/company.controller');

router.post('/register', authMiddleware, createProfile);
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);
router.post('/upload-logo', authMiddleware, uploadLogo);
router.post('/upload-banner', authMiddleware, uploadBanner);

module.exports = router;
