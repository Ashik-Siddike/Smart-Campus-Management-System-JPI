const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Get profile
router.get('/me', protect, userController.getMe);

// Get all users (Admin)
router.get('/', protect, authorize('admin'), userController.getUsers);

// Get admin dashboard stats
router.get('/stats', protect, authorize('admin'), userController.getStats);

module.exports = router;
