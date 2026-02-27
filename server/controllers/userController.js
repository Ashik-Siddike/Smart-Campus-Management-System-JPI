const pool = require('../config/db');

// @desc    Get current logged in user profile
// @route   GET /api/users/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const [users] = await pool.query(
            'SELECT id, name, roll, department, shift, semester, role, created_at FROM users WHERE id = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = users[0];
        let profileData = { user };

        // Fetch additional role-specific data if needed
        if (user.role === 'student') {
            const [students] = await pool.query('SELECT * FROM students WHERE user_id = ?', [user.id]);
            profileData.studentDetails = students[0];
        } else if (user.role === 'teacher') {
            const [teachers] = await pool.query('SELECT * FROM teachers WHERE user_id = ?', [user.id]);
            profileData.teacherDetails = teachers[0];
        }

        res.json(profileData);
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
    try {
        const { role } = req.query; // filter by role
        let query = 'SELECT id, name, roll, department, shift, semester, role FROM users';
        let queryParams = [];

        if (role) {
            query += ' WHERE role = ?';
            queryParams.push(role);
        }

        const [users] = await pool.query(query, queryParams);
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ message: 'Server error fetching users' });
    }
};

// @desc    Get dashboard stats (Admin only)
// @route   GET /api/users/stats
// @access  Private/Admin
exports.getStats = async (req, res) => {
    try {
        const [studentCount] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "student"');
        const [teacherCount] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "teacher"');

        // Department-wise student chart data
        const [deptStats] = await pool.query(`
            SELECT department as name, COUNT(*) as value 
            FROM users 
            WHERE role = 'student' AND department IS NOT NULL 
            GROUP BY department
        `);

        res.json({
            totalStudents: studentCount[0].count,
            totalTeachers: teacherCount[0].count,
            departmentStats: deptStats
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ message: 'Server error fetching stats' });
    }
};
