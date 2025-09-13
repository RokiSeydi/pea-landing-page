let authToken = localStorage.getItem('authToken');

// DOM elements
const loginModal = document.getElementById('loginModal');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');

// Check authentication on load
document.addEventListener('DOMContentLoaded', () => {
    if (authToken) {
        showDashboard();
    } else {
        showLoginModal();
    }
});

// Login form handler
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch('/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });
        
        const data = await response.json();
        
        if (response.ok) {
            authToken = data.token;
            localStorage.setItem('authToken', authToken);
            document.getElementById('adminUsername').textContent = data.user.username;
            showDashboard();
        } else {
            showError(data.error || 'Login failed');
        }
    } catch (error) {
        showError('Connection error. Please try again.');
    }
});

// Logout handler
document.getElementById('logoutBtn').addEventListener('click', () => {
    authToken = null;
    localStorage.removeItem('authToken');
    showLoginModal();
});

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        switchTab(tabName);
    });
});

function showLoginModal() {
    loginModal.classList.remove('hidden');
    dashboard.classList.add('hidden');
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    hideError();
}

function showDashboard() {
    loginModal.classList.add('hidden');
    dashboard.classList.remove('hidden');
    loadDashboardData();
}

function showError(message) {
    loginError.textContent = message;
    loginError.classList.remove('hidden');
}

function hideError() {
    loginError.classList.add('hidden');
}

function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active', 'border-primary', 'text-primary');
            btn.classList.remove('border-transparent', 'text-gray-500');
        } else {
            btn.classList.remove('active', 'border-primary', 'text-primary');
            btn.classList.add('border-transparent', 'text-gray-500');
        }
    });
    
    // Show/hide content
    document.querySelectorAll('.tab-content').forEach(content => {
        if (content.id === tabName) {
            content.classList.remove('hidden');
        } else {
            content.classList.add('hidden');
        }
    });
    
    // Load tab-specific data
    if (tabName === 'conversations') {
        loadConversations();
    } else if (tabName === 'patients') {
        loadPatients();
    } else if (tabName === 'questions') {
        loadQuestions();
    }
}

async function loadDashboardData() {
    try {
        // Load stats
        const statsResponse = await fetch('/api/stats', {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (statsResponse.ok) {
            const stats = await statsResponse.json();
            document.getElementById('totalPatients').textContent = stats.totalPatients;
            document.getElementById('totalConversations').textContent = stats.totalConversations;
            document.getElementById('totalQuestions').textContent = stats.totalQuestions;
            document.getElementById('activeUsers').textContent = stats.activeUsers;
        }
        
        // Load initial tab content
        loadConversations();
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

async function loadConversations() {
    const conversationsList = document.getElementById('conversationsList');
    conversationsList.innerHTML = '<div class="text-center py-8 text-gray-500">Loading conversations...</div>';
    
    try {
        const response = await fetch('/api/conversations', {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            const conversations = await response.json();
            renderConversations(conversations);
        } else {
            conversationsList.innerHTML = '<div class="text-center py-8 text-red-500">Failed to load conversations</div>';
        }
    } catch (error) {
        console.error('Error loading conversations:', error);
        conversationsList.innerHTML = '<div class="text-center py-8 text-red-500">Error loading conversations</div>';
    }
}

async function loadPatients() {
    const patientsList = document.getElementById('patientsList');
    patientsList.innerHTML = '<div class="text-center py-8 text-gray-500">Loading patients...</div>';
    
    try {
        const response = await fetch('/api/patients', {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            const patients = await response.json();
            renderPatients(patients);
        } else {
            patientsList.innerHTML = '<div class="text-center py-8 text-red-500">Failed to load patients</div>';
        }
    } catch (error) {
        console.error('Error loading patients:', error);
        patientsList.innerHTML = '<div class="text-center py-8 text-red-500">Error loading patients</div>';
    }
}

async function loadQuestions() {
    const questionsList = document.getElementById('questionsList');
    questionsList.innerHTML = '<div class="text-center py-8 text-gray-500">Loading questions...</div>';
    
    try {
        const response = await fetch('/api/questions', {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            const questions = await response.json();
            renderQuestions(questions);
        } else {
            questionsList.innerHTML = '<div class="text-center py-8 text-red-500">Failed to load questions</div>';
        }
    } catch (error) {
        console.error('Error loading questions:', error);
        questionsList.innerHTML = '<div class="text-center py-8 text-red-500">Error loading questions</div>';
    }
}

function renderConversations(conversations) {
    const conversationsList = document.getElementById('conversationsList');
    
    if (conversations.length === 0) {
        conversationsList.innerHTML = '<div class="text-center py-8 text-gray-500">No conversations yet</div>';
        return;
    }
    
    const html = conversations.slice(0, 20).map(conv => `
        <div class="border border-gray-200 rounded-lg p-4">
            <div class="flex justify-between items-start mb-2">
                <div class="flex items-center space-x-2">
                    <span class="font-medium text-gray-900">${conv.patients?.username || 'Unknown'}</span>
                    <span class="px-2 py-1 text-xs rounded ${conv.message_type === 'user' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}">
                        ${conv.message_type}
                    </span>
                </div>
                <span class="text-sm text-gray-500">${new Date(conv.timestamp).toLocaleString()}</span>
            </div>
            <p class="text-gray-700 text-sm">${conv.message.substring(0, 200)}${conv.message.length > 200 ? '...' : ''}</p>
        </div>
    `).join('');
    
    conversationsList.innerHTML = html;
}

function renderPatients(patients) {
    const patientsList = document.getElementById('patientsList');
    
    if (patients.length === 0) {
        patientsList.innerHTML = '<div class="text-center py-8 text-gray-500">No patients registered yet</div>';
        return;
    }
    
    const html = patients.map(patient => `
        <div class="border border-gray-200 rounded-lg p-4">
            <div class="flex justify-between items-start">
                <div>
                    <h4 class="font-medium text-gray-900">${patient.username}</h4>
                    <p class="text-sm text-gray-500">ID: ${patient.telegram_user_id}</p>
                    <p class="text-sm text-gray-500">Joined: ${new Date(patient.created_at).toLocaleDateString()}</p>
                    ${patient.last_active ? `<p class="text-sm text-gray-500">Last active: ${new Date(patient.last_active).toLocaleDateString()}</p>` : ''}
                </div>
                <span class="px-2 py-1 text-xs rounded ${patient.last_active && new Date(patient.last_active) > new Date(Date.now() - 7*24*60*60*1000) ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                    ${patient.last_active && new Date(patient.last_active) > new Date(Date.now() - 7*24*60*60*1000) ? 'Active' : 'Inactive'}
                </span>
            </div>
        </div>
    `).join('');
    
    patientsList.innerHTML = html;
}

function renderQuestions(questions) {
    const questionsList = document.getElementById('questionsList');
    
    if (questions.length === 0) {
        questionsList.innerHTML = '<div class="text-center py-8 text-gray-500">No questions generated yet</div>';
        return;
    }
    
    const html = questions.slice(0, 10).map(item => `
        <div class="border border-gray-200 rounded-lg p-4">
            <div class="flex justify-between items-start mb-3">
                <span class="font-medium text-gray-900">${item.patients?.username || 'Unknown'}</span>
                <span class="text-sm text-gray-500">${new Date(item.created_at).toLocaleString()}</span>
            </div>
            <div class="mb-3">
                <p class="text-sm text-gray-600 mb-2"><strong>User message:</strong></p>
                <p class="text-sm text-gray-700 bg-gray-50 p-2 rounded">${item.user_message}</p>
            </div>
            <div>
                <p class="text-sm text-gray-600 mb-2"><strong>Generated questions:</strong></p>
                <ul class="text-sm text-gray-700 space-y-1">
                    ${item.questions.map((q, i) => `<li>${i + 1}. ${q}</li>`).join('')}
                </ul>
            </div>
        </div>
    `).join('');
    
    questionsList.innerHTML = html;
}

// Initialize tab styles
document.querySelectorAll('.tab-btn').forEach(btn => {
    if (btn.classList.contains('active')) {
        btn.classList.add('border-primary', 'text-primary');
    } else {
        btn.classList.add('border-transparent', 'text-gray-500', 'hover:text-gray-700', 'hover:border-gray-300');
    }
});