/**
 * Attendance Tracking Logic
 */

let currentDate = new Date().toISOString().split('T')[0];
// Schema: records[date] = { students: { id: status }, teachers: { id: {in: time, out: time} } }
let attendanceRecords = {};

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('attendanceDate').value = currentDate;
    initAttendanceData();
    loadAttendanceData();

    // Automatically switch tabs if not role admin
    const userInfo = JSON.parse(localStorage.getItem('sms_current_user') || '{}');
    if (userInfo.role === 'teacher') {
        // Teachers shouldn't access the teacher attendance tab usually, or maybe view only
        // The HTML hides it anyway via .admin-only
        switchTab('studentTab');
    }
});

function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    const btn = document.querySelector(`.tab-btn[onclick="switchTab('${tabId}')"]`);
    if (btn) btn.classList.add('active');

    document.getElementById(tabId).classList.add('active');
}

function initAttendanceData() {
    const saved = localStorage.getItem('sms_attendance');
    if (saved) {
        attendanceRecords = JSON.parse(saved);
    }
}

function loadAttendanceData() {
    currentDate = document.getElementById('attendanceDate').value;
    if (!attendanceRecords[currentDate]) {
        attendanceRecords[currentDate] = { students: {}, teachers: {} };
    }

    renderStudentAttendance();
    renderTeacherAttendance();
}

function saveAttendance() {
    localStorage.setItem('sms_attendance', JSON.stringify(attendanceRecords));
    showNotification(`Attendance for ${currentDate} saved successfully!`, 'success');
}

// ------------------- STUDENT ATTENDANCE -------------------

function renderStudentAttendance() {
    const tbody = document.getElementById('studentAttBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const studentsData = JSON.parse(localStorage.getItem('sms_students') || '[]');
    const filterClass = document.getElementById('filterClass').value;

    const displayStudents = filterClass
        ? studentsData.filter(s => s.class === filterClass)
        : studentsData;

    if (displayStudents.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 2rem; color: var(--text-muted);">No students found. Add some from the Students module.</td></tr>`;
        return;
    }

    displayStudents.forEach(std => {
        const tr = document.createElement('tr');
        const status = attendanceRecords[currentDate].students[std.id] || 'present'; // default present visually

        tr.innerHTML = `
            <td><strong>${std.rollNumber}</strong></td>
            <td>
                <div style="display:flex; align-items:center; gap: 0.5rem;">
                    <img src="${std.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(std.name)}&background=39B8FF&color=fff`}" style="width: 30px; height: 30px; border-radius: 50%;">
                    ${std.name}
                </div>
            </td>
            <td><span class="badge badge-info">${std.class}</span></td>
            <td>
                <div class="attendance-actions">
                    <button class="status-btn present ${status === 'present' ? 'active' : ''}" onclick="markStudent('${std.id}', 'present', this)">Present</button>
                    <button class="status-btn absent ${status === 'absent' ? 'active' : ''}" onclick="markStudent('${std.id}', 'absent', this)">Absent</button>
                    <button class="status-btn leave ${status === 'leave' ? 'active' : ''}" onclick="markStudent('${std.id}', 'leave', this)">Leave</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);

        // Auto-save default to present if not set explicitly
        if (!attendanceRecords[currentDate].students[std.id]) {
            attendanceRecords[currentDate].students[std.id] = 'present';
        }
    });
}

function markStudent(id, status, btnElement) {
    attendanceRecords[currentDate].students[id] = status;

    // Update UI directly for smooth experience
    const parent = btnElement.parentElement;
    parent.querySelectorAll('.status-btn').forEach(b => b.classList.remove('active'));
    btnElement.classList.add('active');
}


// ------------------- TEACHER ATTENDANCE (DOUBLE SHIFT) -------------------

function renderTeacherAttendance() {
    const tbody = document.getElementById('teacherAttBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const teachersData = JSON.parse(localStorage.getItem('sms_teachers') || '[]');

    if (teachersData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 2rem; color: var(--text-muted);">No teachers found. Add some from the Teachers module.</td></tr>`;
        return;
    }

    teachersData.forEach(t => {
        const tr = document.createElement('tr');
        const record = attendanceRecords[currentDate].teachers[t.id] || { in: null, out: null };

        const inBadge = record.in ? `<span class="time-badge">${record.in}</span>` : `<button class="btn btn-secondary" style="padding: 0.4rem 0.8rem;" onclick="markTeacherTime('${t.id}', 'in')"><i class="fas fa-clock"></i> Mark In</button>`;
        const outBadge = record.out ? `<span class="time-badge">${record.out}</span>` : `<button class="btn btn-secondary" style="padding: 0.4rem 0.8rem;" onclick="markTeacherTime('${t.id}', 'out')" ${!record.in ? 'disabled' : ''}><i class="fas fa-sign-out-alt"></i> Mark Out</button>`;

        tr.innerHTML = `
            <td><strong>${t.name}</strong></td>
            <td><span class="badge badge-success">${t.subject}</span></td>
            <td>${inBadge}</td>
            <td>${outBadge}</td>
        `;
        tbody.appendChild(tr);
    });
}

function markTeacherTime(id, type) {
    if (!attendanceRecords[currentDate].teachers[id]) {
        attendanceRecords[currentDate].teachers[id] = { in: null, out: null };
    }

    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    attendanceRecords[currentDate].teachers[id][type] = timeString;
    renderTeacherAttendance(); // Re-render to update badges

    // Auto save
    localStorage.setItem('sms_attendance', JSON.stringify(attendanceRecords));
}
