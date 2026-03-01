const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Get profile (logged in user)
router.get('/me', protect, userController.getMe);

// Get admin dashboard stats — MUST be before /:id
router.get('/stats', protect, authorize('admin'), userController.getStats);

// Get all users (Admin & Teacher)
router.get('/', protect, authorize('admin', 'teacher'), userController.getUsers);

// Get single user
router.get('/:id', protect, authorize('admin'), userController.getUser);

// Create new user (Admin only)
router.post('/', protect, authorize('admin'), userController.createUser);

// Update user (Admin only)
router.put('/:id', protect, authorize('admin'), userController.updateUser);

// Delete user (Admin only)
router.delete('/:id', protect, authorize('admin'), userController.deleteUser);

module.exports = router;
