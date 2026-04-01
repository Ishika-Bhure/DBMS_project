const API_URL = 'http://localhost:5000/api';

function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.form-section').forEach(f => f.classList.remove('active'));
    
    if (tab === 'login') {
        document.querySelectorAll('.tab')[0].classList.add('active');
        document.getElementById('loginForm').classList.add('active');
    } else {
        document.querySelectorAll('.tab')[1].classList.add('active');
        document.getElementById('registerForm').classList.add('active');
    }
    document.getElementById('authMessage').innerText = '';
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        
        if (res.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('studentName', data.name);
            localStorage.setItem('studentId', data.studentId);
            window.location.href = 'dashboard.html';
        } else {
            document.getElementById('authMessage').innerText = data.message;
        }
    } catch (err) {
        document.getElementById('authMessage').innerText = 'Server error. Please try again.';
    }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        
        if (res.ok) {
            document.getElementById('authMessage').style.color = '#4facfe';
            document.getElementById('authMessage').innerText = 'Registration successful! Please login.';
            switchTab('login');
        } else {
            document.getElementById('authMessage').style.color = '#ff6b6b';
            document.getElementById('authMessage').innerText = data.message;
        }
    } catch (err) {
        document.getElementById('authMessage').style.color = '#ff6b6b';
        document.getElementById('authMessage').innerText = 'Server error. Please try again.';
    }
});

// Check if already logged in
if (localStorage.getItem('token')) {
    window.location.href = 'dashboard.html';
}
