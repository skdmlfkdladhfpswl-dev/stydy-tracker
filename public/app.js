const state = {
    isLogin: true,
    user: JSON.parse(localStorage.getItem('user')) || null
};

// DOM Elements
const authView = document.getElementById('auth-view');
const dashboardView = document.getElementById('dashboard-view');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubmit = document.getElementById('auth-submit');
const toggleAuth = document.getElementById('toggle-auth');
const toggleMsg = document.getElementById('toggle-msg');
const userEmailDisplay = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout-btn');
const logForm = document.getElementById('log-form');
const historyList = document.getElementById('history-list');
const totalDurationText = document.getElementById('total-duration');
const totalSessionsText = document.getElementById('total-sessions');

// Initialize
function init() {
    if (state.user) {
        showDashboard();
    } else {
        showAuth();
    }
}

// View Management
function showAuth() {
    authView.classList.remove('hidden');
    dashboardView.classList.add('hidden');
}

function showDashboard() {
    authView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
    userEmailDisplay.textContent = state.user.email;
    fetchStats();
    fetchLogs();
    
    // Set default date to today
    document.getElementById('study-date').valueAsDate = new Date();
}

// Toggle Login/Signup
toggleAuth.addEventListener('click', (e) => {
    e.preventDefault();
    state.isLogin = !state.isLogin;
    authTitle.textContent = state.isLogin ? '로그인' : '회원가입';
    authSubmit.textContent = state.isLogin ? '로그인' : '회원가입';
    toggleMsg.textContent = state.isLogin ? '계정이 없으신가요?' : '이미 계정이 있으신가요?';
    toggleAuth.textContent = state.isLogin ? '회원가입' : '로그인';
});

// Auth Logic
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const endpoint = state.isLogin ? '/api/auth/login' : '/api/auth/signup';

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();

        if (response.ok) {
            const userData = state.isLogin ? data.user : data;
            state.user = userData;
            localStorage.setItem('user', JSON.stringify(userData));
            showDashboard();
        } else {
            alert(data.error || '오류가 발생했습니다.');
        }
    } catch (err) {
        alert('서버와 연결할 수 없습니다.');
    }
});

// Logout
logoutBtn.addEventListener('click', () => {
    state.user = null;
    localStorage.removeItem('user');
    showAuth();
});

// Fetch Stats
async function fetchStats() {
    try {
        const res = await fetch(`/api/study/${state.user.id}/stats`);
        const data = await res.json();
        totalDurationText.textContent = `${data.total_duration || 0}분`;
        totalSessionsText.textContent = `${data.sessions || 0}회`;
    } catch (err) {
        console.error('Stats fetch error:', err);
    }
}

// Fetch Logs
async function fetchLogs() {
    try {
        const res = await fetch(`/api/study/${state.user.id}`);
        const logs = await res.json();
        
        historyList.innerHTML = '';
        logs.forEach(log => {
            const row = document.createElement('tr');
            const date = new Date(log.study_date).toLocaleDateString();
            row.innerHTML = `
                <td>${date}</td>
                <td>${log.duration}분</td>
            `;
            historyList.appendChild(row);
        });
    } catch (err) {
        console.error('Logs fetch error:', err);
    }
}

// Add Log
logForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const study_date = document.getElementById('study-date').value;
    const duration = document.getElementById('duration').value;

    try {
        const res = await fetch('/api/study', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: state.user.id,
                study_date,
                duration: parseInt(duration)
            })
        });

        if (res.ok) {
            document.getElementById('duration').value = '';
            fetchStats();
            fetchLogs();
        } else {
            const data = await res.json();
            alert(data.error || '기록 추가에 실패했습니다.');
        }
    } catch (err) {
        alert('서버와 연결할 수 없습니다.');
    }
});

init();
