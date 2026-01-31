const API_URL = 'http://localhost:3000';

// Helper to show toast messages
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerText = message;
    document.body.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 100);

    // Remove after 3s
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Helper for API calls with fetch
async function apiCall(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };
    if (body) options.body = JSON.stringify(body);

    const res = await fetch(`${API_URL}${endpoint}`, options);
    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
    }
    return data;
}

// Auth functions
async function login(username, password) {
    try {
        await apiCall('/auth/login', 'POST', { username, password });
        window.location.href = '/dashboard.html';
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function register(username, password) {
    try {
        await apiCall('/auth/register', 'POST', { username, password });
        showToast('Registration successful! Please login.');
        // Switch to login view
        toggleAuthMode();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function logout() {
    try {
        await apiCall('/auth/logout', 'POST');
        window.location.href = '/index.html';
    } catch (error) {
        console.error(error);
        // Force redirect anyway
        window.location.href = '/index.html';
    }
}


// Task functions
async function fetchTasks() {
    try {
        const tasks = await apiCall('/tasks');
        renderTasks(tasks);
    } catch (error) {
        if (error.message.includes('Authentication required') || error.message.includes('Unauthorized')) {
            window.location.href = '/index.html';
        } else {
            console.error('Fetch tasks error:', error);
            // Don't show toast on 401 redirect
        }
    }
}

async function createTask(title, description, priority, deadline, category) {
    try {
        await apiCall('/tasks', 'POST', { title, description, priority, deadline, category });
        fetchTasks();
        showToast('Task created');
        document.getElementById('taskForm').reset();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function updateTaskStatus(id, status) {
    try {
        await apiCall(`/tasks/${id}`, 'PATCH', { status });
        fetchTasks();
        showToast('Task updated');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure?')) return;
    try {
        await apiCall(`/tasks/${id}`, 'DELETE');
        fetchTasks();
        showToast('Task deleted');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// Render functions
function renderTasks(tasks) {
    const container = document.getElementById('taskList');
    if (!container) return;

    container.innerHTML = tasks.length ? '' : '<p class="subtitle">No tasks yet. Create one above!</p>';

    tasks.forEach(task => {
        const isCompleted = task.status === 'completed';
        const deadlineDate = task.deadline ? new Date(task.deadline).toLocaleDateString() : 'No deadline';

        const div = document.createElement('div');
        div.className = `task-item ${isCompleted ? 'completed' : ''} priority-${task.priority || 'medium'}`;

        div.innerHTML = `
      <div class="task-content">
        <div class="task-header">
            <h3>${task.title}</h3>
            <span class="badge badge-${task.priority || 'medium'}">${task.priority || 'medium'}</span>
        </div>
        <p>${task.description || ''}</p>
        <div class="task-meta">
            <span class="meta-item">📅 ${deadlineDate}</span>
            <span class="meta-item">🏷️ ${task.category || 'General'}</span>
        </div>
      </div>
      <div class="task-actions">
        ${!isCompleted ? `<button data-id="${task._id}" class="btn-complete">✓</button>` : ''}
        <button data-id="${task._id}" class="btn-delete">🗑</button>
      </div>
    `;
        container.appendChild(div);
    });
}

function toggleAuthMode() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    if (loginForm && registerForm) {
        loginForm.classList.toggle('hidden');
        registerForm.classList.toggle('hidden');
    }
}


// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Auth Page Logic
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const showRegisterLink = document.getElementById('showRegister');
    const showLoginLink = document.getElementById('showLogin');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            login(
                document.getElementById('loginUsername').value,
                document.getElementById('loginPassword').value
            );
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            register(
                document.getElementById('regUsername').value,
                document.getElementById('regPassword').value
            );
        });
    }

    if (showRegisterLink) {
        showRegisterLink.addEventListener('click', toggleAuthMode);
    }

    if (showLoginLink) {
        showLoginLink.addEventListener('click', toggleAuthMode);
    }

    // Logout Logic
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Dashboard Logic
    const taskForm = document.getElementById('taskForm');
    if (taskForm) {
        // We are on dashboard, fetch tasks
        fetchTasks();

        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            createTask(
                document.getElementById('taskTitle').value,
                document.getElementById('taskDesc').value,
                document.getElementById('taskPriority').value,
                document.getElementById('taskDeadline').value,
                document.getElementById('taskCategory').value
            );
        });
    }

    const taskList = document.getElementById('taskList');
    if (taskList) {
        taskList.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;

            if (btn.classList.contains('btn-complete')) {
                const id = btn.getAttribute('data-id');
                updateTaskStatus(id, 'completed');
            }
            if (btn.classList.contains('btn-delete')) {
                const id = btn.getAttribute('data-id');
                deleteTask(id);
            }
        });
    }
});

// Expose global functions for onclick handlers in generated HTML (delete/update)
window.updateTaskStatus = updateTaskStatus;
window.deleteTask = deleteTask;
window.logout = logout;
