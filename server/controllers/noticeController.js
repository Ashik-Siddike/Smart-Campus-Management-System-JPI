const pool = require('../config/db');

// @desc    Admin posts notice
// @route   POST /api/notices
// @access  Private/Admin
exports.createNotice = async (req, res) => {
    try {
        const { title, message } = req.body;

        if (!title || !message) {
            return res.status(400).json({ message: 'Title and message are required' });
        }

        const [result] = await pool.query(
            'INSERT INTO notices (title, message) VALUES (?, ?)',
            [title, message]
        );

        res.status(201).json({ id: result.insertId, title, message });
    } catch (error) {
        console.error('Create notice error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all notices
// @route   GET /api/notices
// @access  Private (All Roles)
exports.getNotices = async (req, res) => {
    try {
        const [notices] = await pool.query('SELECT * FROM notices ORDER BY created_at DESC');
        res.json(notices);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
