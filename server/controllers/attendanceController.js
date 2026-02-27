const pool = require('../config/db');

// @desc    Mark attendance for students
// @route   POST /api/attendance
// @access  Private (Teacher/Admin)
exports.markAttendance = async (req, res) => {
    try {
        const { date, records } = req.body;
        // records: [{ student_id: 1, status: 'present' }, { student_id: 2, status: 'absent' }]

        if (!date || !records || records.length === 0) {
            return res.status(400).json({ message: 'Date and attendance records are required' });
        }

        // We can do a bulk insert or iterate
        const values = records.map(record => [record.student_id, date, record.status]);

        await pool.query(
            'INSERT INTO attendance (student_id, date, status) VALUES ? ON DUPLICATE KEY UPDATE status = VALUES(status)',
            [values]
        );

        res.status(201).json({ message: 'Attendance marked successfully' });
    } catch (error) {
        console.error('Mark attendance error:', error);
        res.status(500).json({ message: 'Server error while marking attendance' });
    }
};

// @desc    Get attendance records (filtered)
// @route   GET /api/attendance
// @access  Private
exports.getAttendance = async (req, res) => {
    try {
        const { date, department, shift, semester } = req.query;
        let query = `
            SELECT a.id, a.date, a.status, s.id as student_id, u.name, u.roll, u.department, u.shift, u.semester
            FROM attendance a
            JOIN students s ON a.student_id = s.id
            JOIN users u ON s.user_id = u.id
            WHERE 1=1
        `;
        const queryParams = [];

        if (date) {
            query += ' AND a.date = ?';
            queryParams.push(date);
        }
        if (department) {
            query += ' AND u.department = ?';
            queryParams.push(department);
        }
        if (shift) {
            query += ' AND u.shift = ?';
            queryParams.push(shift);
        }
        if (semester) {
            query += ' AND u.semester = ?';
            queryParams.push(semester);
        }

        const [records] = await pool.query(query, queryParams);
        res.json(records);
    } catch (error) {
        console.error('Get attendance error:', error);
        res.status(500).json({ message: 'Server error while fetching attendance' });
    }
};

// @desc    Get student attendance percentage
// @route   GET /api/attendance/student/:id
// @access  Private
exports.getStudentAttendanceStats = async (req, res) => {
    try {
        const studentId = req.params.id;

        const [stats] = await pool.query(`
            SELECT 
                COUNT(*) as total_days,
                SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_days
            FROM attendance
            WHERE student_id = ?
        `, [studentId]);

        const total = stats[0].total_days || 0;
        const present = stats[0].present_days || 0;
        const percentage = total > 0 ? ((present / total) * 100).toFixed(2) : 0;

        res.json({
            studentId,
            totalDays: total,
            presentDays: present,
            percentage: parseFloat(percentage)
        });
    } catch (error) {
        console.error('Get percentage error:', error);
        res.status(500).json({ message: 'Server error while calculating attendance' });
    }
};
