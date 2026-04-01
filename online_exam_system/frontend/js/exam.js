const API_URL = 'http://localhost:5000/api';
let questions = [];
let currentQuestionIndex = 0;
let answers = {}; // { question_id: 'A' }
let timerInterval;
let examDurationSeconds = 0;

document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    const examId = localStorage.getItem('currentExamId');
    const duration = localStorage.getItem('currentExamDuration');
    const examName = localStorage.getItem('currentExamName');
    
    if (!token || !examId) {
        window.location.href = 'dashboard.html';
        return;
    }

    document.getElementById('examNameTitle').innerText = examName;
    document.getElementById('studentNameDisplay').innerText = `Student: ${localStorage.getItem('studentName')}`;
    examDurationSeconds = parseInt(duration) * 60;

    startWebcam();
    setupProctoring();
    await fetchQuestions(token, examId);
    startTimer();
});

async function fetchQuestions(token, examId) {
    try {
        const res = await fetch(`${API_URL}/exam/questions/${examId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401 || res.status === 403) {
            window.location.href = 'index.html';
            return;
        }
        questions = await res.json();
        
        if (questions.length === 0) {
            document.getElementById('examContent').innerHTML = '<p>No questions found for this exam.</p>';
            return;
        }

        renderQuestionNav();
        renderQuestions();
        showQuestion(currentQuestionIndex);
    } catch (err) {
        document.getElementById('examContent').innerHTML = '<p>Error loading questions.</p>';
    }
}

function renderQuestionNav() {
    const nav = document.getElementById('questionNav');
    nav.innerHTML = '';
    questions.forEach((q, index) => {
        const btn = document.createElement('button');
        btn.className = 'q-btn';
        btn.innerText = index + 1;
        btn.onclick = () => showQuestion(index);
        btn.id = `nav-btn-${index}`;
        nav.appendChild(btn);
    });
}

function renderQuestions() {
    const container = document.getElementById('examContent');
    container.innerHTML = '';

    questions.forEach((q, index) => {
        const div = document.createElement('div');
        div.className = 'question-card';
        div.id = `q-${index}`;
        
        let html = `<h3>Q${index + 1}: ${q.question_text}</h3>`;
        
        if (q.type === 'MCQ') {
            html += `<div class="options-container">`;
            ['a', 'b', 'c', 'd'].forEach(opt => {
                if (q[`option_${opt}`]) {
                    const val = opt.toUpperCase();
                    html += `
                        <label class="option-label">
                            <input type="radio" name="q${q.question_id}" value="${val}" onchange="saveAnswer(${q.question_id}, '${val}', ${index})">
                            ${q[`option_${opt}`]}
                        </label>
                    `;
                }
            });
            html += `</div>`;
        } else {
            html += `<textarea class="subjective-textarea" placeholder="Type your answer here..." onblur="saveAnswer(${q.question_id}, this.value, ${index})"></textarea>`;
        }
        
        div.innerHTML = html;
        container.appendChild(div);
    });
}

function showQuestion(index) {
    document.querySelectorAll('.question-card').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.q-btn').forEach(b => b.classList.remove('active'));
    
    document.getElementById(`q-${index}`).classList.add('active');
    document.getElementById(`nav-btn-${index}`).classList.add('active');
    
    currentQuestionIndex = index;
    
    document.getElementById('prevBtn').style.visibility = index === 0 ? 'hidden' : 'visible';
    
    if (index === questions.length - 1) {
        document.getElementById('nextBtn').style.display = 'none';
        document.getElementById('submitBtn').style.display = 'block';
    } else {
        document.getElementById('nextBtn').style.display = 'block';
        document.getElementById('submitBtn').style.display = 'none';
    }
}

function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) showQuestion(currentQuestionIndex + 1);
}

function prevQuestion() {
    if (currentQuestionIndex > 0) showQuestion(currentQuestionIndex - 1);
}

function saveAnswer(questionId, value, index) {
    answers[questionId] = value;
    const btn = document.getElementById(`nav-btn-${index}`);
    if (value.trim() !== '') {
        btn.classList.add('answered');
    } else {
        btn.classList.remove('answered');
    }
}

async function startWebcam() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        document.getElementById('proctor-video').srcObject = stream;
    } catch (err) {
        console.warn('Webcam permission denied or not available.');
    }
}

function setupProctoring() {
    // Tab switching detection
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            showToast("Tab switching detected! Continuing this behavior will result in auto-submission.");
            // Optional: Increment warning count and auto-submit after X warnings
        }
    });

    // Prevent refresh warning
    window.addEventListener("beforeunload", (e) => {
        e.preventDefault();
        e.returnValue = "Are you sure you want to leave? Your progress may be lost.";
    });
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4000);
}

function startTimer() {
    const display = document.getElementById('timerDisplay');
    
    timerInterval = setInterval(() => {
        if (examDurationSeconds <= 0) {
            clearInterval(timerInterval);
            display.innerText = "00:00";
            alert("Time's up! Auto-submitting exam.");
            submitExam(true);
            return;
        }
        
        const m = Math.floor(examDurationSeconds / 60);
        const s = examDurationSeconds % 60;
        display.innerText = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        examDurationSeconds--;
    }, 1000);
}

async function submitExam(isAuto = false) {
    if (!isAuto && !confirm("Are you sure you want to submit the exam?")) return;
    
    clearInterval(timerInterval);
    const token = localStorage.getItem('token');
    const examId = localStorage.getItem('currentExamId');
    
    // Format answers array
    const formattedAnswers = Object.keys(answers).map(qId => ({
        question_id: parseInt(qId),
        answer: answers[qId]
    }));

    try {
        const res = await fetch(`${API_URL}/exam/submit-exam`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ exam_id: examId, answers: formattedAnswers })
        });
        
        if (res.ok) {
            // Stop webcam
            const stream = document.getElementById('proctor-video').srcObject;
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            window.location.href = 'result.html';
        } else {
            alert("Error submitting exam. Please try again.");
        }
    } catch (err) {
        alert("Server error during submission.");
    }
}
