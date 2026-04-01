const pool = require('../config/db');

// Add a new exam (Admin)
exports.createExam = async (req, res) => {
    const { exam_name, duration } = req.body;
    try {
        const [result] = await pool.query('INSERT INTO Exam (exam_name, duration) VALUES (?, ?)', [exam_name, duration]);
        res.status(201).json({ message: 'Exam created successfully', examId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Error creating exam', error: error.message });
    }
};

// Add question to an exam (Admin)
exports.addQuestion = async (req, res) => {
    const { exam_id, question_text, option_a, option_b, option_c, option_d, correct_answer, type } = req.body;
    try {
        await pool.query(
            'INSERT INTO Question_Bank (exam_id, question_text, option_a, option_b, option_c, option_d, correct_answer, type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [exam_id, question_text, option_a, option_b, option_c, option_d, correct_answer, type]
        );
        res.status(201).json({ message: 'Question added successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error adding question', error: error.message });
    }
};

// Get available exams for Student Dashboard
exports.getAvailableExams = async (req, res) => {
    try {
        const [exams] = await pool.query('SELECT * FROM Exam');
        res.status(200).json(exams);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching exams', error: error.message });
    }
};

// Get questions for a specific exam
exports.getQuestions = async (req, res) => {
    const { exam_id } = req.params;
    try {
        // Exclude correct_answer from response so students can't see it
        const [questions] = await pool.query(
            'SELECT question_id, exam_id, question_text, option_a, option_b, option_c, option_d, type FROM Question_Bank WHERE exam_id = ? ORDER BY RAND()',
            [exam_id]
        );
        res.status(200).json(questions);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching questions', error: error.message });
    }
};

// Submit an exam and calculate score
exports.submitExam = async (req, res) => {
    const { exam_id, answers } = req.body; // answers is an array: [{ question_id, answer }]
    const student_id = req.studentId;

    try {
        // Calculate score
        let score = 0;
        let subjectiveCount = 0;

        for (let ans of answers) {
            // Check correct answer
            const [questions] = await pool.query('SELECT correct_answer, type FROM Question_Bank WHERE question_id = ?', [ans.question_id]);
            if (questions.length > 0) {
                const q = questions[0];
                if (q.type === 'MCQ') {
                    if (q.correct_answer === ans.answer) {
                        score += 1; // +1 for correct MCQ
                    } else {
                        // Optional negative marking could be implemented here (e.g., score -= 0.25)
                    }
                } else {
                    subjectiveCount += 1; // Manual grading later
                }
            }
            
            // Save answer
            await pool.query(
                'INSERT INTO Answer_Sheet (student_id, exam_id, question_id, answer) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE answer = ?',
                [student_id, exam_id, ans.question_id, ans.answer, ans.answer]
            );
        }

        // Save result
        const status = score >= 1 ? 'PASS' : 'FAIL'; // basic logic, needs actual threshold if preferred
        await pool.query(
            'INSERT INTO Result (student_id, exam_id, score, status) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE score = ?, status = ?',
            [student_id, exam_id, score, subjectiveCount > 0 ? 'PENDING' : status, score, subjectiveCount > 0 ? 'PENDING' : status]
        );

        res.status(200).json({ message: 'Exam submitted successfully', score, subjectiveCount });
    } catch (error) {
        res.status(500).json({ message: 'Error submitting exam', error: error.message });
    }
};

// Get results for a student
exports.getResults = async (req, res) => {
    const student_id = req.studentId;
    try {
        const [results] = await pool.query(`
            SELECT r.result_id, e.exam_name, r.score, r.status 
            FROM Result r
            JOIN Exam e ON r.exam_id = e.exam_id
            WHERE r.student_id = ?
        `, [student_id]);
        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching results', error: error.message });
    }
};
