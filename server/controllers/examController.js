const pool = require('../config/db');

// @desc    Create new exam
// @route   POST /api/exams
// @access  Private/Admin
exports.createExam = async (req, res) => {
    try {
        const { name, date, semester } = req.body;

        if (!name || !date || !semester) {
            return res.status(400).json({ message: 'Name, date, and semester are required' });
        }

        const [result] = await pool.query(
            'INSERT INTO exams (name, date, semester) VALUES (?, ?, ?)',
            [name, date, semester]
        );

        res.status(201).json({ id: result.insertId, name, date, semester });
    } catch (error) {
        console.error('Create exam error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all exams
// @route   GET /api/exams
// @access  Private
exports.getExams = async (req, res) => {
    try {
        const [exams] = await pool.query('SELECT * FROM exams ORDER BY date DESC');
        res.json(exams);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Upload marks for students
// @route   POST /api/exams/marks
// @access  Private (Teacher/Admin)
exports.uploadMarks = async (req, res) => {
    try {
        const { exam_id, subject, marks } = req.body;
        // marks: [{ student_id: 1, marks: 85.5 }, ...]

        if (!exam_id || !subject || !marks || marks.length === 0) {
            return res.status(400).json({ message: 'Exam ID, subject, and marks array are required' });
        }

        const values = marks.map(m => [m.student_id, exam_id, subject, m.marks]);

        await pool.query(
            'INSERT INTO marks (student_id, exam_id, subject, marks) VALUES ?',
            [values]
        );

        res.status(201).json({ message: 'Marks uploaded successfully' });
    } catch (error) {
        console.error('Upload marks error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get student results
// @route   GET /api/exams/results/student/:id
// @access  Private
exports.getStudentResults = async (req, res) => {
    try {
        const studentId = req.params.id;

        const [results] = await pool.query(`
            SELECT m.id, m.subject, m.marks, e.name as exam_name, e.date as exam_date, e.semester
            FROM marks m
            JOIN exams e ON m.exam_id = e.id
            WHERE m.student_id = ?
            ORDER BY e.date DESC
        `, [studentId]);

        res.json(results);
    } catch (error) {
        console.error('Get result error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
