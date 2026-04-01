const API_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'index.html';
        return;
    }
    fetchResults(token);
});

async function fetchResults(token) {
    const studentId = localStorage.getItem('studentId');
    try {
        const res = await fetch(`${API_URL}/exam/result/${studentId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401 || res.status === 403) {
            logout();
            return;
        }
        const results = await res.json();
        
        const container = document.getElementById('resultsContainer');
        container.innerHTML = '';

        if (results.length === 0) {
            container.innerHTML = '<p>No exam results found.</p>';
            return;
        }

        results.forEach(result => {
            const el = document.createElement('div');
            el.className = `result-card ${result.status.toLowerCase()}`;
            el.innerHTML = `
                <div>
                    <h3 style="color: #fff;">${result.exam_name}</h3>
                    <p style="color: #b0b0b0;">Status: <span style="text-transform: capitalize;">${result.status}</span></p>
                    ${result.status === 'PENDING' ? '<p style="color: #ff9800; font-size: 0.8rem;">Subjective answers pending manual grading.</p>' : ''}
                </div>
                <div class="result-score">
                    Score: ${result.score}
                </div>
            `;
            container.appendChild(el);
        });
    } catch (err) {
        document.getElementById('resultsContainer').innerHTML = '<p style="color: #ff6b6b;">Failed to load results.</p>';
    }
}

function downloadPDF() {
    const element = document.getElementById('pdf-content');
    html2pdf().from(element).save('Exam_Results.pdf');
}

function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
}
