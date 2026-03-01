const pool = require('../config/db');
const bcrypt = require('bcrypt');

// @desc    Get current logged in user profile
// @route   GET /api/users/me
exports.getMe = async (req, res) => {
    try {
        const [users] = await pool.query(
            'SELECT id, name, roll, department, shift, semester, role, created_at FROM users WHERE id = ?',
            [req.user.id]
        );
        if (users.length === 0) return res.status(404).json({ message: 'User not found' });
        const user = users[0];
        let profileData = { user };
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
exports.getUsers = async (req, res) => {
    try {
        const { role, department, shift } = req.query;
        let query = 'SELECT id, name, roll, department, shift, semester, role FROM users WHERE 1=1';
        let params = [];
        if (role) { query += ' AND role = ?'; params.push(role); }
        if (department) { query += ' AND department = ?'; params.push(department); }
        if (shift) { query += ' AND shift = ?'; params.push(shift); }
        const [users] = await pool.query(query, params);
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ message: 'Server error fetching users' });
    }
};

// @desc    Get single user
// @route   GET /api/users/:id
exports.getUser = async (req, res) => {
    try {
        const [users] = await pool.query(
            'SELECT id, name, roll, department, shift, semester, role FROM users WHERE id = ?',
            [req.params.id]
        );
        if (users.length === 0) return res.status(404).json({ message: 'User not found' });
        res.json(users[0]);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create new user (Admin only)
// @route   POST /api/users
exports.createUser = async (req, res) => {
    try {
        const { name, roll, department, shift, semester, role, password } = req.body;
        if (!name || !role || !password) {
            return res.status(400).json({ message: 'Name, role, and password are required' });
        }
        // Check duplicate roll for students
        if (role === 'student' && roll) {
            const [existing] = await pool.query('SELECT id FROM users WHERE roll = ?', [roll]);
            if (existing.length > 0) return res.status(400).json({ message: 'Roll number already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO users (name, roll, department, shift, semester, role, password) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, roll || null, department || null, shift || null, semester || null, role, hashedPassword]
        );
        res.status(201).json({ message: 'User created successfully', userId: result.insertId });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ message: 'Server error creating user' });
    }
};

// @desc    Update user (Admin only)
// @route   PUT /api/users/:id
exports.updateUser = async (req, res) => {
    try {
        const { name, roll, department, shift, semester, role, password } = req.body;
        const userId = req.params.id;

        let updateFields = [];
        let params = [];

        if (name) { updateFields.push('name = ?'); params.push(name); }
        if (roll !== undefined) { updateFields.push('roll = ?'); params.push(roll || null); }
        if (department !== undefined) { updateFields.push('department = ?'); params.push(department || null); }
        if (shift !== undefined) { updateFields.push('shift = ?'); params.push(shift || null); }
        if (semester !== undefined) { updateFields.push('semester = ?'); params.push(semester || null); }
        if (role) { updateFields.push('role = ?'); params.push(role); }
        if (password) {
            const hashed = await bcrypt.hash(password, 10);
            updateFields.push('password = ?');
            params.push(hashed);
        }

        if (updateFields.length === 0) return res.status(400).json({ message: 'No fields to update' });

        params.push(userId);
        await pool.query(`UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`, params);
        res.json({ message: 'User updated successfully' });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ message: 'Server error updating user' });
    }
};

// @desc    Delete user (Admin only)
// @route   DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
    try {
        const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [req.params.id]);
        if (users.length === 0) return res.status(404).json({ message: 'User not found' });
        await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ message: 'Server error deleting user' });
    }
};

// @desc    Get dashboard stats (Admin only)
// @route   GET /api/users/stats
exports.getStats = async (req, res) => {
    try {
        const [studentCount] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "student"');
        const [teacherCount] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "teacher"');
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
