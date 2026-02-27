const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/noticeController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('admin'), noticeController.createNotice);
router.get('/', protect, noticeController.getNotices);

module.exports = router;
