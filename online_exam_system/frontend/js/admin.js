const API_URL = 'http://localhost:5000/api';

function toggleMCQFields() {
    const type = document.getElementById('qType').value;
    const fields = document.getElementById('mcqFields');
    if (type === 'SUBJECTIVE') {
        fields.style.display = 'none';
    } else {
        fields.style.display = 'block';
    }
}

document.getElementById('createExamForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const exam_name = document.getElementById('examName').value;
    const duration = document.getElementById('examDuration').value;

    try {
        const res = await fetch(`${API_URL}/exam/create-exam`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ exam_name, duration })
        });
        const data = await res.json();
        
        const msgStr = document.getElementById('examMsg');
        if (res.ok) {
            msgStr.style.color = '#4facfe';
            msgStr.innerText = `${data.message} (Exam ID: ${data.examId})`;
            e.target.reset();
        } else {
            msgStr.style.color = '#ff6b6b';
            msgStr.innerText = data.message;
        }
    } catch (err) {
        document.getElementById('examMsg').innerText = 'Server Error';
    }
});

document.getElementById('addQuestionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const body = {
        exam_id: document.getElementById('qExamId').value,
        question_text: document.getElementById('qText').value,
        type: document.getElementById('qType').value
    };

    if (body.type === 'MCQ') {
        body.option_a = document.getElementById('qOptA').value;
        body.option_b = document.getElementById('qOptB').value;
        body.option_c = document.getElementById('qOptC').value;
        body.option_d = document.getElementById('qOptD').value;
        body.correct_answer = document.getElementById('qCorrect').value;
    } else {
        body.correct_answer = 'SUBJECTIVE';
    }

    try {
        const res = await fetch(`${API_URL}/exam/add-question`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const data = await res.json();
        
        const msgStr = document.getElementById('qMsg');
        if (res.ok) {
            msgStr.style.color = '#4facfe';
            msgStr.innerText = data.message;
            e.target.reset();
            toggleMCQFields();
        } else {
            msgStr.style.color = '#ff6b6b';
            msgStr.innerText = data.message;
        }
    } catch (err) {
        document.getElementById('qMsg').innerText = 'Server Error';
    }
});
