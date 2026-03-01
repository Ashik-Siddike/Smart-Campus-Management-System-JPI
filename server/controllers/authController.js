const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// @desc    Login
// @route   POST /api/auth/login
exports.login = async (req, res) => {
    try {
        const { roll, name, role, password } = req.body;

        if (!role || !password) {
            return res.status(400).json({ message: 'Role and password are required' });
        }

        let query, queryParams;

        if (role === 'student') {
            // Students login with roll number (unique identifier)
            if (!roll) return res.status(400).json({ message: 'Roll number is required for student login' });
            query = 'SELECT * FROM users WHERE roll = ? AND role = ?';
            queryParams = [roll, 'student'];
        } else {
            // Admin/Teacher login with name
            if (!name) return res.status(400).json({ message: 'Name is required' });
            query = 'SELECT * FROM users WHERE name = ? AND role = ?';
            queryParams = [name, role];
        }

        const [users] = await pool.query(query, queryParams);

        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials. User not found.' });
        }

        const user = users[0];

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Incorrect password. Please try again.' });
        }

        const payload = {
            id: user.id,
            role: user.role,
            department: user.department,
            shift: user.shift,
            semester: user.semester
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback_secret_key', { expiresIn: '7d' });

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                roll: user.roll,
                role: user.role,
                department: user.department,
                shift: user.shift,
                semester: user.semester
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
};

// @desc    Student self-registration
// @route   POST /api/auth/register
exports.register = async (req, res) => {
    try {
        const { name, roll, department, shift, semester, password } = req.body;

        if (!name || !roll || !department || !shift || !password) {
            return res.status(400).json({ message: 'Name, roll, department, shift, and password are required' });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        // Check if roll already exists
        const [existing] = await pool.query('SELECT id FROM users WHERE roll = ?', [roll]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'This roll number is already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            'INSERT INTO users (name, roll, department, shift, semester, role, password) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, roll, department, shift, semester || null, 'student', hashedPassword]
        );

        res.status(201).json({ message: 'Account created successfully! You can now log in.' });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// @desc    Update profile (name, phone, address, semester)
// @route   PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
    try {
        const { name, phone, address, semester } = req.body;
        const userId = req.user.id;

        const updateFields = [];
        const params = [];

        if (name) { updateFields.push('name = ?'); params.push(name); }
        if (phone !== undefined) { updateFields.push('phone = ?'); params.push(phone); }
        if (address !== undefined) { updateFields.push('address = ?'); params.push(address); }
        if (semester) { updateFields.push('semester = ?'); params.push(semester); }

        if (updateFields.length === 0) return res.status(400).json({ message: 'No fields to update' });

        params.push(userId);
        await pool.query(`UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`, params);

        // Return updated user
        const [users] = await pool.query(
            'SELECT id, name, roll, phone, address, department, shift, semester, role FROM users WHERE id = ?',
            [userId]
        );

        res.json({ message: 'Profile updated successfully', user: users[0] });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ message: 'Server error updating profile' });
    }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Current and new passwords are required' });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters' });
        }

        const [users] = await pool.query('SELECT password FROM users WHERE id = ?', [userId]);
        if (users.length === 0) return res.status(404).json({ message: 'User not found' });

        const isMatch = await bcrypt.compare(currentPassword, users[0].password);
        if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

        const hashed = await bcrypt.hash(newPassword, 10);
        await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashed, userId]);

        res.json({ message: 'Password changed successfully!' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ message: 'Server error changing password' });
    }
};
