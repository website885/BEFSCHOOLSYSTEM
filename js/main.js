/**
 * Main application scripts for School Management System
 * Handles Theme toggle, Sidebar navigation, Auth checks, and Utilities.
 */

document.addEventListener('DOMContentLoaded', () => {
    initAuthCheck();
    initTheme();
    initSidebar();
    initProfileMenu();
    updateUIForRole();
});

// Authentication Guard
function initAuthCheck() {
    const isLoginPage = window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname === '';
    const currentUserInfo = localStorage.getItem('sms_current_user');

    if (!currentUserInfo && !isLoginPage) {
        window.location.href = 'login.html';
    }

    if (currentUserInfo && !isLoginPage) {
        const user = JSON.parse(currentUserInfo);
        const nameDisplays = document.querySelectorAll('.user-name-display');
        const roleDisplays = document.querySelectorAll('.user-role-display');

        nameDisplays.forEach(el => el.textContent = user.name);
        roleDisplays.forEach(el => el.textContent = user.role === 'admin' ? 'Administrator' : 'Teacher');
    }
}

// Update Navigation & UI based on Role
function updateUIForRole() {
    const currentUserInfo = localStorage.getItem('sms_current_user');
    if (currentUserInfo) {
        const user = JSON.parse(currentUserInfo);
        if (user.role === 'teacher') {
            // Hide Admin-only links if we are a teacher
            const adminOnlyLinks = document.querySelectorAll('.admin-only');
            adminOnlyLinks.forEach(link => link.style.display = 'none');
        }
    }
}

// Theme Management (Dark/Light Mode)
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('sms_theme') || 'light';

    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';

            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('sms_theme', newTheme);
            updateThemeIcon(newTheme);

            // Re-render charts if they exist
            if (window.renderCharts) {
                window.renderCharts();
            }
        });
    }
}

function updateThemeIcon(theme) {
    const icon = document.querySelector('#theme-toggle i');
    if (icon) {
        if (theme === 'dark') {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    }
}

// Sidebar Functionality
function initSidebar() {
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const appContainer = document.querySelector('.app-container');

    if (sidebarToggle && appContainer) {
        sidebarToggle.addEventListener('click', () => {
            if (window.innerWidth <= 992) {
                appContainer.classList.toggle('sidebar-active');
            } else {
                appContainer.classList.toggle('sidebar-collapsed');
            }
        });

        // Close sidebar on mobile when clicking outside
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 992 &&
                !e.target.closest('.sidebar') &&
                !e.target.closest('#sidebar-toggle') &&
                appContainer.classList.contains('sidebar-active')) {
                appContainer.classList.remove('sidebar-active');
            }
        });

        // Set active nav link
        const currentPath = window.location.pathname.split('/').pop() || 'dashboard.html';
        const navLinks = document.querySelectorAll('.nav-links li a');
        navLinks.forEach(link => {
            if (link.getAttribute('href') === currentPath) {
                link.parentElement.classList.add('active');
            }
        });
    }
}

// Profile Menu and Logout
function initProfileMenu() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    // Add Change Credentials Button
    const profileMenu = document.querySelector('.profile-menu');
    if (profileMenu && !document.getElementById('settings-btn')) {
        const settingsBtn = document.createElement('button');
        settingsBtn.className = 'btn-icon';
        settingsBtn.id = 'settings-btn';
        settingsBtn.title = 'Change Credentials';
        settingsBtn.style.cssText = 'width: 30px; height: 30px; margin-left:10px;';
        settingsBtn.innerHTML = '<i class="fas fa-cog"></i>';

        // Insert right before logout button
        if (logoutBtn) {
            profileMenu.insertBefore(settingsBtn, logoutBtn);
        } else {
            profileMenu.appendChild(settingsBtn);
        }

        settingsBtn.addEventListener('click', () => {
            // Pre-fill current username
            const currentUserInfo = localStorage.getItem('sms_current_user');
            if (currentUserInfo) {
                const user = JSON.parse(currentUserInfo);
                document.getElementById('newUsername').value = user.username || '';
            }
            openModal('settingsModalOverlay');
        });
    }

    // Inject Settings Modal
    injectSettingsModal();
}

function injectSettingsModal() {
    if (document.getElementById('settingsModalOverlay')) return;

    const modalHTML = `
    <div class="modal-overlay" id="settingsModalOverlay">
        <div class="modal" style="max-width: 400px;">
            <div class="modal-header" style="background: var(--sidebar-bg); border-bottom: 1px solid var(--border-color); border-radius: 12px 12px 0 0; padding: 1rem;">
                <h3 style="margin: 0;">Change Credentials</h3>
                <button class="btn-icon" onclick="closeModal('settingsModalOverlay')" style="border:none;background:transparent;width:30px;height:30px;"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body" style="padding: 1.5rem;">
                <form id="changeCredsForm" onsubmit="saveCredentials(event)">
                    <div class="form-group">
                        <label class="form-label" style="font-size:0.85rem;margin-bottom:0.3rem;">New Username</label>
                        <input type="text" id="newUsername" class="form-control" required>
                    </div>
                    <div class="form-group" style="margin-top:1rem;">
                        <label class="form-label" style="font-size:0.85rem;margin-bottom:0.3rem;">New Password</label>
                        <input type="password" id="newPassword" class="form-control" required>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1.5rem;">Save Changes</button>
                </form>
            </div>
        </div>
    </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function saveCredentials(e) {
    e.preventDefault();
    const newUser = document.getElementById('newUsername').value;
    const newPass = document.getElementById('newPassword').value;

    const currentUserInfo = localStorage.getItem('sms_current_user');
    if (!currentUserInfo) return;

    const user = JSON.parse(currentUserInfo);

    // Save to respective role storage
    if (user.role === 'admin') {
        localStorage.setItem('sms_admin_creds', JSON.stringify({ user: newUser, pass: newPass }));
    } else {
        localStorage.setItem('sms_teacher_creds', JSON.stringify({ user: newUser, pass: newPass }));
    }

    showNotification('Credentials updated successfully!', 'success');
    closeModal('settingsModalOverlay');

    // Update current session username
    user.username = newUser;
    localStorage.setItem('sms_current_user', JSON.stringify(user));
}

function logout() {
    localStorage.removeItem('sms_current_user');
    window.location.href = 'login.html';
}

// Common Utilities for Mock Data Generation
function generateId(prefix) {
    return prefix + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
}

function showNotification(message, type = 'success') {
    // Create notification element dynamically
    const notif = document.createElement('div');
    notif.className = `custom-notification ${type} animate-slide-right`;

    const icon = type === 'success' ? 'fa-check-circle' : (type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle');

    notif.innerHTML = `
        <div class="notification-content">
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        </div>
    `;

    // Inline styles for the notification
    Object.assign(notif.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        backgroundColor: 'var(--card-bg)',
        backdropFilter: 'var(--glass-blur)',
        border: 'var(--glass-border)',
        padding: '1rem 1.5rem',
        borderRadius: 'var(--border-radius-sm)',
        boxShadow: 'var(--glass-shadow)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        color: 'var(--text-main)',
        minWidth: '250px'
    });

    const iconEl = notif.querySelector('i');
    if (type === 'success') iconEl.style.color = 'var(--success)';
    if (type === 'error') iconEl.style.color = 'var(--danger)';

    document.body.appendChild(notif);

    // Auto remove after 3s
    setTimeout(() => {
        notif.style.animation = 'slideOutRight 0.5s ease forwards';
        setTimeout(() => notif.remove(), 500);
    }, 3000);
}

// Generic Modal Handling
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// Close modals when clicking outside
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('active');
    }
});

// Image Upload Utility (Base64)
function processImageUpload(inputEvent, hiddenInputId, previewImgId) {
    const file = inputEvent.target.files[0];
    if (file) {
        // Enforce max size ~2MB
        if (file.size > 2 * 1024 * 1024) {
            showNotification('Image size must be less than 2MB', 'error');
            inputEvent.target.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = function (e) {
            const result = e.target.result;
            const hiddenInput = document.getElementById(hiddenInputId);
            if (hiddenInput) hiddenInput.value = result;

            const previewImg = document.getElementById(previewImgId);
            if (previewImg) {
                previewImg.src = result;
                previewImg.style.display = 'block';
            }
        };
        reader.readAsDataURL(file);
    }
}
