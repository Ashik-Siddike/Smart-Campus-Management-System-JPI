const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subjectController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, subjectController.getSubjects);
router.post('/', protect, authorize('admin', 'teacher'), subjectController.createSubject);
router.delete('/:id', protect, authorize('admin'), subjectController.deleteSubject);

module.exports = router;
