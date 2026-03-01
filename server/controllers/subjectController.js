const pool = require('../config/db');

// @desc    Get subjects (filtered by department + semester)
// @route   GET /api/subjects
exports.getSubjects = async (req, res) => {
    try {
        const { department, semester } = req.query;
        let query = 'SELECT * FROM subjects WHERE 1=1';
        const params = [];
        if (department) { query += ' AND department = ?'; params.push(department); }
        if (semester) { query += ' AND semester = ?'; params.push(semester); }
        query += ' ORDER BY name ASC';
        const [subjects] = await pool.query(query, params);
        res.json(subjects);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching subjects' });
    }
};

// @desc    Add subject
// @route   POST /api/subjects
exports.createSubject = async (req, res) => {
    try {
        const { name, code, department, semester } = req.body;
        if (!name || !department || !semester) {
            return res.status(400).json({ message: 'Name, department, and semester are required' });
        }
        const [result] = await pool.query(
            'INSERT INTO subjects (name, code, department, semester) VALUES (?, ?, ?, ?)',
            [name, code || null, department, semester]
        );
        res.status(201).json({ message: 'Subject added', id: result.insertId });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'This subject already exists for this department & semester' });
        }
        res.status(500).json({ message: 'Error creating subject' });
    }
};

// @desc    Delete subject
// @route   DELETE /api/subjects/:id
exports.deleteSubject = async (req, res) => {
    try {
        await pool.query('DELETE FROM subjects WHERE id = ?', [req.params.id]);
        res.json({ message: 'Subject deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Error deleting subject' });
    }
};
