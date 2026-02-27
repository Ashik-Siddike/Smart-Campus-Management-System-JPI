const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('admin'), examController.createExam);
router.get('/', protect, examController.getExams);
router.post('/marks', protect, authorize('admin', 'teacher'), examController.uploadMarks);
router.get('/results/student/:id', protect, examController.getStudentResults);

module.exports = router;
