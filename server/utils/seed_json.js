const bcrypt = require('bcrypt');
const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

async function seedFromJson() {
    console.log('Starting DB seed from JSON...');
    try {
        const passwordHash = await bcrypt.hash('password123', 10);

        // Ensure departments exist
        await pool.query(`INSERT IGNORE INTO departments (name) VALUES ('Computer'), ('Administration')`);

        // 1. Process Teachers
        const teachersPath = path.join(__dirname, '../../Resources/teachers_details.json');
        const teachersData = JSON.parse(fs.readFileSync(teachersPath, 'utf8'));

        for (const t of teachersData) {
            // "except Principal sir, all teachers and cleaner belong to Computer department"
            let dept = 'Computer';
            let role = 'teacher';

            if (t.designation.toLowerCase().includes('principal')) {
                dept = 'Administration';
                role = 'admin'; // maybe Principal is an admin? Let's make them admin or teacher.
            }

            try {
                // Insert into users
                const [userResult] = await pool.query(
                    `INSERT INTO users (name, department, role, password) VALUES (?, ?, ?, ?)`,
                    [t.name, dept, role, passwordHash]
                );

                // Insert into teachers table
                await pool.query(
                    `INSERT INTO teachers (user_id, subject) VALUES (?, ?)`,
                    [userResult.insertId, t.subject]
                );
                console.log(`Added Teacher: ${t.name} - ${dept}`);
            } catch (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    console.log(`Teacher already exists: ${t.name}`);
                } else {
                    console.error(`Error adding teacher ${t.name}:`, err.message);
                }
            }
        }

        // 2. Process Students
        const studentsPath = path.join(__dirname, '../../Resources/students_details.json');
        const studentsData = JSON.parse(fs.readFileSync(studentsPath, 'utf8'));

        for (const s of studentsData) {
            // "all students are computer department 7th semester 2nd shift"
            const dept = 'Computer';
            const semester = '7th';
            const shift = '2nd Shift';

            try {
                // Insert into users
                const [userResult] = await pool.query(
                    `INSERT INTO users (name, roll, department, shift, semester, role, password) 
                     VALUES (?, ?, ?, ?, ?, 'student', ?)`,
                    [s.name, s.roll, dept, shift, semester, passwordHash]
                );

                // Insert into students table
                await pool.query(
                    `INSERT INTO students (user_id) VALUES (?)`,
                    [userResult.insertId]
                );
                console.log(`Added Student: ${s.name} - Roll ${s.roll}`);
            } catch (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    console.log(`Student already exists: Roll ${s.roll}`);
                } else {
                    console.error(`Error adding student ${s.name}:`, err.message);
                }
            }
        }

        console.log('✅ JSON data seeded successfully!');
    } catch (error) {
        console.error('❌ Error seeding JSON data:', error);
    } finally {
        pool.end();
    }
}

seedFromJson();
