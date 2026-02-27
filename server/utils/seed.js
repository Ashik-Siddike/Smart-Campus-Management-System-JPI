const bcrypt = require('bcrypt');
const pool = require('../config/db');

async function seedDB() {
    try {
        console.log('Seeding database with demo users...');
        const hashedPassword = await bcrypt.hash('password123', 10);

        // Seed Admin
        await pool.query(
            'INSERT IGNORE INTO users (name, role, password) VALUES (?, ?, ?)',
            ['Admin User', 'admin', hashedPassword]
        );

        // Seed Teacher
        await pool.query(
            'INSERT IGNORE INTO users (name, department, role, password) VALUES (?, ?, ?, ?)',
            ['Teacher John', 'Computer', 'teacher', hashedPassword]
        );
        const [teacherUser] = await pool.query('SELECT id FROM users WHERE name = ?', ['Teacher John']);
        await pool.query(
            'INSERT IGNORE INTO teachers (user_id, subject, phone) VALUES (?, ?, ?)',
            [teacherUser[0].id, 'Web Development', '01700000000']
        );

        // Seed Student
        await pool.query(
            'INSERT IGNORE INTO users (name, roll, department, shift, semester, role, password) VALUES (?, ?, ?, ?, ?, ?, ?)',
            ['Student Doe', '101010', 'Computer', '1st Shift', '6th', 'student', hashedPassword]
        );
        const [studentUser] = await pool.query('SELECT id FROM users WHERE name = ?', ['Student Doe']);
        await pool.query(
            'INSERT IGNORE INTO students (user_id, phone, address) VALUES (?, ?, ?)',
            [studentUser[0].id, '01800000000', 'Jashore']
        );

        // Seed Department
        await pool.query('INSERT IGNORE INTO departments (name) VALUES (?), (?), (?), (?)', ['Computer', 'Electrical', 'Civil', 'Mechanical']);

        console.log('Database seeded successfully!');
    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        pool.end();
    }
}

seedDB();
