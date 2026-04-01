const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');
const { verifyToken } = require('./middleware/authMiddleware'); // we will create this middleware

router.get('/questions/:exam_id', verifyToken, examController.getQuestions);
router.post('/submit-exam', verifyToken, examController.submitExam);
router.get('/result/:student_id', verifyToken, examController.getResults);
router.get('/available', verifyToken, examController.getAvailableExams);

// Admin routes can be added here
router.post('/create-exam', examController.createExam); // omitted verifyToken for simplicity, assuming admin logic is separate or basic
router.post('/add-question', examController.addQuestion);

module.exports = router;
