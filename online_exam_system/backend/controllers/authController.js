const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO Student (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword]
        );
        res.status(201).json({ message: 'Student registered successfully', studentId: result.insertId });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Email already exists' });
        }
        res.status(500).json({ message: 'Error registering student', error: error.message });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const [students] = await pool.query('SELECT * FROM Student WHERE email = ?', [email]);
        if (students.length === 0) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        
        const student = students[0];
        const match = await bcrypt.compare(password, student.password);
        
        if (!match) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ studentId: student.student_id }, process.env.JWT_SECRET, { expiresIn: '2h' });
        res.status(200).json({ message: 'Login successful', token, studentId: student.student_id, name: student.name });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error: error.message });
    }
};
