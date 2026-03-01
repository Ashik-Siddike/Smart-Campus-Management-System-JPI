const pool = require('../config/db');

// @desc    Mark attendance (subject-wise, user_id based)
// @route   POST /api/attendance
exports.markAttendance = async (req, res) => {
    try {
        const { date, subject_id, subject_name, department, shift, semester, records } = req.body;
        // records: [{ user_id, status }]

        if (!date || !records || records.length === 0) {
            return res.status(400).json({ message: 'Date and records are required' });
        }
        if (!subject_name) {
            return res.status(400).json({ message: 'Subject is required' });
        }

        // Upsert each record
        for (const rec of records) {
            await pool.query(`
                INSERT INTO attendance (user_id, date, subject_id, subject_name, department, shift, semester, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE status = VALUES(status)
            `, [rec.user_id, date, subject_id || null, subject_name, department || null, shift || null, semester || null, rec.status]);
        }

        res.status(201).json({ message: 'Attendance saved successfully' });
    } catch (error) {
        console.error('Mark attendance error:', error);
        res.status(500).json({ message: 'Server error while saving attendance' });
    }
};

// @desc    Get attendance records for a class session (to pre-fill form)
// @route   GET /api/attendance
exports.getAttendance = async (req, res) => {
    try {
        const { date, department, shift, semester, subject_name } = req.query;

        let query = `
            SELECT a.id, a.user_id, a.date, a.status, a.subject_name, a.subject_id,
                   u.name, u.roll, u.department, u.shift, u.semester
            FROM attendance a
            JOIN users u ON a.user_id = u.id
            WHERE 1=1
        `;
        const params = [];

        if (date) { query += ' AND a.date = ?'; params.push(date); }
        if (department) { query += ' AND a.department = ?'; params.push(department); }
        if (shift) { query += ' AND a.shift = ?'; params.push(shift); }
        if (semester) { query += ' AND a.semester = ?'; params.push(semester); }
        if (subject_name) { query += ' AND a.subject_name = ?'; params.push(subject_name); }

        query += ' ORDER BY u.roll ASC';

        const [records] = await pool.query(query, params);
        res.json(records);
    } catch (error) {
        console.error('Get attendance error:', error);
        res.status(500).json({ message: 'Server error while fetching attendance' });
    }
};

// @desc    Get attendance history for a student (grouped by subject)
// @route   GET /api/attendance/history/:userId
exports.getStudentHistory = async (req, res) => {
    try {
        const { userId } = req.params;
        const { department, semester } = req.query;

        // Per-subject summary
        const [subjectSummary] = await pool.query(`
            SELECT 
                subject_name,
                semester,
                COUNT(*) as total_classes,
                SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_count,
                ROUND(SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) as percentage
            FROM attendance
            WHERE user_id = ?
            GROUP BY subject_name, semester
            ORDER BY semester, subject_name
        `, [userId]);

        // Recent records
        const [recentRecords] = await pool.query(`
            SELECT a.date, a.subject_name, a.status, a.semester
            FROM attendance a
            WHERE a.user_id = ?
            ORDER BY a.date DESC, a.subject_name ASC
            LIMIT 60
        `, [userId]);

        // Overall stats
        const [overall] = await pool.query(`
            SELECT 
                COUNT(*) as total_classes,
                SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_count
            FROM attendance WHERE user_id = ?
        `, [userId]);

        const total = overall[0].total_classes || 0;
        const present = overall[0].present_count || 0;

        res.json({
            overall: {
                total,
                present,
                absent: total - present,
                percentage: total > 0 ? ((present / total) * 100).toFixed(1) : 0
            },
            bySubject: subjectSummary,
            recentRecords
        });
    } catch (error) {
        console.error('Student history error:', error);
        res.status(500).json({ message: 'Server error fetching attendance history' });
    }
};

// @desc    Get attendance stats for student dashboard (old compat)
// @route   GET /api/attendance/student/:id
exports.getStudentAttendanceStats = async (req, res) => {
    try {
        const userId = req.params.id;
        const [stats] = await pool.query(`
            SELECT 
                COUNT(*) as total_days,
                SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_days
            FROM attendance WHERE user_id = ?
        `, [userId]);

        const total = stats[0].total_days || 0;
        const present = stats[0].present_days || 0;
        res.json({
            studentId: userId,
            totalDays: total,
            presentDays: present,
            percentage: total > 0 ? ((present / total) * 100).toFixed(2) : 0
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
