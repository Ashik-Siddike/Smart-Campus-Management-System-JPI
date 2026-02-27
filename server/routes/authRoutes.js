const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Allow users to register (helpful for initial setup)
router.post('/register', authController.register);

// Main login endpoint
router.post('/login', authController.login);

module.exports = router;
