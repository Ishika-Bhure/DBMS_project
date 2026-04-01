const API_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('welcomeName').innerText = `Welcome, ${localStorage.getItem('studentName')}`;
    fetchExams(token);
});

async function fetchExams(token) {
    try {
        const res = await fetch(`${API_URL}/exam/available`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401 || res.status === 403) {
            logout();
            return;
        }
        const exams = await res.json();
        
        const container = document.getElementById('examList');
        container.innerHTML = '';

        if (exams.length === 0) {
            container.innerHTML = '<p>No exams available at the moment.</p>';
            return;
        }

        exams.forEach(exam => {
            const el = document.createElement('div');
            el.className = 'card exam-card';
            el.innerHTML = `
                <div class="exam-info">
                    <div class="exam-title">${exam.exam_name}</div>
                    <div class="badge">Duration: ${exam.duration} mins</div>
                    <p style="font-size: 0.9rem; color: #b0b0b0;">Ensure your webcam is working before starting the exam.</p>
                </div>
                <button class="btn btn-primary" onclick="startExam(${exam.exam_id}, ${exam.duration}, '${exam.exam_name}')">Start Exam</button>
            `;
            container.appendChild(el);
        });
    } catch (err) {
        document.getElementById('examList').innerHTML = '<p style="color: #ff6b6b;">Failed to load exams.</p>';
    }
}

function startExam(examId, duration, name) {
    localStorage.setItem('currentExamId', examId);
    localStorage.setItem('currentExamDuration', duration);
    localStorage.setItem('currentExamName', name);
    window.location.href = 'exam.html';
}

function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
}
