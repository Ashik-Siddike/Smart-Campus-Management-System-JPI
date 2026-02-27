const pool = require('../config/db');

// @desc    Add fee record
// @route   POST /api/fees
// @access  Private/Admin
exports.addFeeRecord = async (req, res) => {
    try {
        const { student_id, total_amount, paid_amount, date } = req.body;

        if (!student_id || !total_amount || !date) {
            return res.status(400).json({ message: 'Student ID, total amount, and date are required' });
        }

        const paid = paid_amount || 0;
        const due_amount = total_amount - paid;

        const [result] = await pool.query(
            'INSERT INTO fees (student_id, total_amount, paid_amount, due_amount, date) VALUES (?, ?, ?, ?, ?)',
            [student_id, total_amount, paid, due_amount, date]
        );

        res.status(201).json({ message: 'Fee record added', id: result.insertId });
    } catch (error) {
        console.error('Add fee error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update fee payment
// @route   PUT /api/fees/:id
// @access  Private/Admin
exports.updateFeePayment = async (req, res) => {
    try {
        const { paid_amount } = req.body;
        const feeId = req.params.id;

        const [fees] = await pool.query('SELECT * FROM fees WHERE id = ?', [feeId]);
        if (fees.length === 0) {
            return res.status(404).json({ message: 'Fee record not found' });
        }

        const fee = fees[0];
        const newPaidAmount = parseFloat(fee.paid_amount) + parseFloat(paid_amount);
        const newDueAmount = parseFloat(fee.total_amount) - newPaidAmount;

        await pool.query(
            'UPDATE fees SET paid_amount = ?, due_amount = ? WHERE id = ?',
            [newPaidAmount, newDueAmount, feeId]
        );

        res.json({ message: 'Fee updated successfully', paid: newPaidAmount, due: newDueAmount });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get student fees
// @route   GET /api/fees/student/:id
// @access  Private
exports.getStudentFees = async (req, res) => {
    try {
        const studentId = req.params.id;
        const [fees] = await pool.query('SELECT * FROM fees WHERE student_id = ? ORDER BY date DESC', [studentId]);
        res.json(fees);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get total fee income summary
// @route   GET /api/fees/summary
// @access  Private/Admin
exports.getFeeSummary = async (req, res) => {
    try {
        const [summary] = await pool.query(`
            SELECT 
                SUM(total_amount) as total_expected,
                SUM(paid_amount) as total_collected,
                SUM(due_amount) as total_due
            FROM fees
        `);
        res.json(summary[0]);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
