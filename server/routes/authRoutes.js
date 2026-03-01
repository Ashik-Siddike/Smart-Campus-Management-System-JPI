const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Student self-registration (public)
router.post('/register', authController.register);

// Login (public)
router.post('/login', authController.login);

// Update profile (protected)
router.put('/profile', protect, authController.updateProfile);

// Change password (protected)
router.put('/change-password', protect, authController.changePassword);

module.exports = router;
