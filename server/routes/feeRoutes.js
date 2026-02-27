const express = require('express');
const router = express.Router();
const feeController = require('../controllers/feeController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('admin'), feeController.addFeeRecord);
router.put('/:id', protect, authorize('admin'), feeController.updateFeePayment);
router.get('/student/:id', protect, feeController.getStudentFees);
router.get('/summary', protect, authorize('admin'), feeController.getFeeSummary);

module.exports = router;
