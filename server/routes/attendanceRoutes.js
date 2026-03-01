const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Mark attendance (Teacher/Admin)
router.post('/', protect, authorize('admin', 'teacher'), attendanceController.markAttendance);

// Get attendance records for a session (pre-fill form)
router.get('/', protect, attendanceController.getAttendance);

// Get attendance history for a specific student (by user_id)
router.get('/history/:userId', protect, attendanceController.getStudentHistory);

// Legacy: Get student attendance stats
router.get('/student/:id', protect, attendanceController.getStudentAttendanceStats);

module.exports = router;
