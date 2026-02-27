const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    try {
        const { name, roll, department, shift, role, password } = req.body;

        // Basic validation
        if (!name || !role || !password) {
            return res.status(400).json({ message: 'Name, role, and password are required' });
        }

        // Build query based on provided fields
        // The prompt says "Match roll + department + shift combination"
        // Let's assume if role is 'student', roll, department, shift are required
        let query = 'SELECT * FROM users WHERE name = ? AND role = ?';
        let queryParams = [name, role];

        if (role === 'student') {
            if (!roll || !department || !shift) {
                return res.status(400).json({ message: 'Student roll, department, and shift are required' });
            }
            query += ' AND roll = ? AND department = ? AND shift = ?';
            queryParams.push(roll, department, shift);
        } else {
            // For teacher/admin they might just have name, role, and optionally department
            if (department) {
                query += ' AND department = ?';
                queryParams.push(department);
            }
        }

        const [users] = await pool.query(query, queryParams);

        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials or user not found' });
        }

        const user = users[0];

        // Validating password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generating JWT token
        const payload = {
            id: user.id,
            role: user.role,
            department: user.department,
            shift: user.shift,
            semester: user.semester
        };

        const token = jwt.sign(
            payload,
            process.env.JWT_SECRET || 'fallback_secret_key',
            { expiresIn: '1d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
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

// Optional: Register function mainly for creating initial users during dev
exports.register = async (req, res) => {
    try {
        const { name, roll, department, shift, semester, role, password } = req.body;

        if (!name || !role || !password) {
            return res.status(400).json({ message: 'Name, role, and password are required' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await pool.query(
            'INSERT INTO users (name, roll, department, shift, semester, role, password) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, roll || null, department || null, shift || null, semester || null, role, hashedPassword]
        );

        res.status(201).json({ message: 'User registered successfully', userId: result.insertId });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};
