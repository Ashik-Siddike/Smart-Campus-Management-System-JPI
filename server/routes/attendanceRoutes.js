const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('admin', 'teacher'), attendanceController.markAttendance);
router.get('/', protect, attendanceController.getAttendance);
router.get('/student/:id', protect, attendanceController.getStudentAttendanceStats);

module.exports = router;
