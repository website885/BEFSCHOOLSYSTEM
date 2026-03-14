/**
 * Exam Results Logic
 */

let examResults = {}; // Schema: { term_className: { studentId: {subj1, subj2, subj3, subj4} } }
let currentStudents = [];
let customSubjects = {
    subj1: 'English',
    subj2: 'Urdu',
    subj3: 'Math',
    subj4: 'Science',
    subj5: 'History',
    subj6: 'Geography',
    subj7: 'Computer',
    subj8: 'Art'
};

document.addEventListener('DOMContentLoaded', () => {
    initResultsData();
    renderResultsView();
});

function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    const btn = document.querySelector(`.tab-btn[onclick="switchTab('${tabId}')"]`);
    if (btn) btn.classList.add('active');

    document.getElementById(tabId).classList.add('active');

    if (tabId === 'enterMarks') {
        loadStudentsForMarks();
    } else {
        renderResultsView();
    }
}

function initResultsData() {
    const saved = localStorage.getItem('sms_results');
    if (saved) {
        examResults = JSON.parse(saved);
    }
    const savedSubjs = localStorage.getItem('sms_subjects');
    if (savedSubjs) {
        customSubjects = JSON.parse(savedSubjs);
    }
    bindSubjectsToUI();
}

function bindSubjectsToUI() {
    if (document.getElementById('custSubj1')) {
        document.getElementById('custSubj1').value = customSubjects.subj1 || 'Subject 1';
        document.getElementById('custSubj2').value = customSubjects.subj2 || 'Subject 2';
        document.getElementById('custSubj3').value = customSubjects.subj3 || 'Subject 3';
        document.getElementById('custSubj4').value = customSubjects.subj4 || 'Subject 4';
        document.getElementById('custSubj5').value = customSubjects.subj5 || 'Subject 5';
        document.getElementById('custSubj6').value = customSubjects.subj6 || 'Subject 6';
        document.getElementById('custSubj7').value = customSubjects.subj7 || 'Subject 7';
        document.getElementById('custSubj8').value = customSubjects.subj8 || 'Subject 8';
    }
    updateTableHeaders();
}

function updateTableHeaders() {
    if (document.getElementById('th_subj1')) {
        document.getElementById('th_subj1').innerText = customSubjects.subj1 || 'Subject 1';
        document.getElementById('th_subj2').innerText = customSubjects.subj2 || 'Subject 2';
        document.getElementById('th_subj3').innerText = customSubjects.subj3 || 'Subject 3';
        document.getElementById('th_subj4').innerText = customSubjects.subj4 || 'Subject 4';
        document.getElementById('th_subj5').innerText = customSubjects.subj5 || 'Subject 5';
        document.getElementById('th_subj6').innerText = customSubjects.subj6 || 'Subject 6';
        document.getElementById('th_subj7').innerText = customSubjects.subj7 || 'Subject 7';
        document.getElementById('th_subj8').innerText = customSubjects.subj8 || 'Subject 8';
    }
}

function updateCustomSubjects() {
    customSubjects.subj1 = document.getElementById('custSubj1').value || 'Subject 1';
    customSubjects.subj2 = document.getElementById('custSubj2').value || 'Subject 2';
    customSubjects.subj3 = document.getElementById('custSubj3').value || 'Subject 3';
    customSubjects.subj4 = document.getElementById('custSubj4').value || 'Subject 4';
    customSubjects.subj5 = document.getElementById('custSubj5').value || 'Subject 5';
    customSubjects.subj6 = document.getElementById('custSubj6').value || 'Subject 6';
    customSubjects.subj7 = document.getElementById('custSubj7').value || 'Subject 7';
    customSubjects.subj8 = document.getElementById('custSubj8').value || 'Subject 8';

    localStorage.setItem('sms_subjects', JSON.stringify(customSubjects));
    updateTableHeaders();
    renderResultsView();
}

function getRecordKey(term, cls) {
    return `${term}_${cls}`;
}

// ------------------- ENTER MARKS TAB -------------------

function loadStudentsForMarks() {
    const tbody = document.getElementById('enterMarksBody');
    const selectedClass = document.getElementById('enterClassFilter').value;
    const selectedTerm = document.getElementById('enterTermFilter').value;
    const studentsData = JSON.parse(localStorage.getItem('sms_students') || '[]');

    currentStudents = studentsData.filter(s => s.class === selectedClass);

    tbody.innerHTML = '';

    if (currentStudents.length === 0) {
        tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding: 2rem; color: var(--danger);"><strong>No students found in ${selectedClass}.</strong><br><span style="color: var(--text-muted); font-size: 0.9rem;">Please select another class from the dropdown above, or register students in the Students tab first to enter their marks.</span></td></tr>`;
        return;
    }

    const recKey = getRecordKey(selectedTerm, selectedClass);
    if (!examResults[recKey]) examResults[recKey] = {};

    currentStudents.forEach(std => {
        const tr = document.createElement('tr');
        const marks = examResults[recKey][std.id] || { subj1: '', subj2: '', subj3: '', subj4: '', subj5: '', subj6: '', subj7: '', subj8: '' };

        const s1 = marks.subj1 !== undefined ? marks.subj1 : '';
        const s2 = marks.subj2 !== undefined ? marks.subj2 : '';
        const s3 = marks.subj3 !== undefined ? marks.subj3 : '';
        const s4 = marks.subj4 !== undefined ? marks.subj4 : '';
        const s5 = marks.subj5 !== undefined ? marks.subj5 : '';
        const s6 = marks.subj6 !== undefined ? marks.subj6 : '';
        const s7 = marks.subj7 !== undefined ? marks.subj7 : '';
        const s8 = marks.subj8 !== undefined ? marks.subj8 : '';

        tr.innerHTML = `
            <td style="position: sticky; left: 0; background: var(--sidebar-bg); z-index: 1;"><strong>${std.rollNumber}</strong></td>
            <td style="position: sticky; left: 60px; background: var(--sidebar-bg); z-index: 1;">${std.name}</td>
            <td><input type="number" min="0" max="100" class="marks-input form-control" data-id="${std.id}" data-subject="subj1" value="${s1}" style="width: 70px; text-align: center; padding: 0.3rem;"></td>
            <td><input type="number" min="0" max="100" class="marks-input form-control" data-id="${std.id}" data-subject="subj2" value="${s2}" style="width: 70px; text-align: center; padding: 0.3rem;"></td>
            <td><input type="number" min="0" max="100" class="marks-input form-control" data-id="${std.id}" data-subject="subj3" value="${s3}" style="width: 70px; text-align: center; padding: 0.3rem;"></td>
            <td><input type="number" min="0" max="100" class="marks-input form-control" data-id="${std.id}" data-subject="subj4" value="${s4}" style="width: 70px; text-align: center; padding: 0.3rem;"></td>
            <td><input type="number" min="0" max="100" class="marks-input form-control" data-id="${std.id}" data-subject="subj5" value="${s5}" style="width: 70px; text-align: center; padding: 0.3rem;"></td>
            <td><input type="number" min="0" max="100" class="marks-input form-control" data-id="${std.id}" data-subject="subj6" value="${s6}" style="width: 70px; text-align: center; padding: 0.3rem;"></td>
            <td><input type="number" min="0" max="100" class="marks-input form-control" data-id="${std.id}" data-subject="subj7" value="${s7}" style="width: 70px; text-align: center; padding: 0.3rem;"></td>
            <td><input type="number" min="0" max="100" class="marks-input form-control" data-id="${std.id}" data-subject="subj8" value="${s8}" style="width: 70px; text-align: center; padding: 0.3rem;"></td>
        `;
        tbody.appendChild(tr);
    });
}

function saveAllMarks() {
    const selectedClass = document.getElementById('enterClassFilter').value;
    const selectedTerm = document.getElementById('enterTermFilter').value;
    const recKey = getRecordKey(selectedTerm, selectedClass);

    if (!examResults[recKey]) examResults[recKey] = {};

    const inputs = document.querySelectorAll('.marks-input');
    inputs.forEach(input => {
        const id = input.getAttribute('data-id');
        const subj = input.getAttribute('data-subject');
        let val = input.value;

        if (!examResults[recKey][id]) {
            examResults[recKey][id] = { subj1: '', subj2: '', subj3: '', subj4: '', subj5: '', subj6: '', subj7: '', subj8: '' };
        }

        // Validation bound
        if (val !== '' && parseInt(val) > 100) val = '100';
        if (val !== '' && parseInt(val) < 0) val = '0';
        input.value = val;

        examResults[recKey][id][subj] = val;
    });

    localStorage.setItem('sms_results', JSON.stringify(examResults));
    showNotification(`Marks saved for ${selectedClass} (${selectedTerm})`, 'success');
}


// ------------------- VIEW RESULTS TAB -------------------

function calculateGrade(percentage) {
    if (percentage >= 80) return { grd: 'A+', col: 'var(--success)' };
    if (percentage >= 70) return { grd: 'A', col: 'var(--success)' };
    if (percentage >= 60) return { grd: 'B', col: 'var(--info)' };
    if (percentage >= 50) return { grd: 'C', col: 'var(--warning)' };
    if (percentage >= 40) return { grd: 'D', col: 'var(--warning)' };
    return { grd: 'F', col: 'var(--danger)' };
}

function renderResultsView() {
    const tbody = document.getElementById('resultsTableBody');
    if (!tbody) return;

    const selectedClass = document.getElementById('viewClassFilter').value;
    const selectedTerm = document.getElementById('viewTermFilter').value;

    const studentsData = JSON.parse(localStorage.getItem('sms_students') || '[]');
    const clsStudents = studentsData.filter(s => s.class === selectedClass);

    tbody.innerHTML = '';

    const recKey = getRecordKey(selectedTerm, selectedClass);
    const termData = examResults[recKey] || {};

    if (clsStudents.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 2rem;">No students in this class.</td></tr>`;
        return;
    }

    let hasData = false;

    clsStudents.forEach(std => {
        const m = termData[std.id];
        if (!m) return;

        // Calculate Totals conditionally
        const s1 = parseInt(m.subj1 !== undefined ? m.subj1 : m.eng) || 0;
        const s2 = parseInt(m.subj2 !== undefined ? m.subj2 : m.urdu) || 0;
        const s3 = parseInt(m.subj3 !== undefined ? m.subj3 : m.math) || 0;
        const s4 = parseInt(m.subj4 !== undefined ? m.subj4 : m.sci) || 0;
        const s5 = parseInt(m.subj5) || 0;
        const s6 = parseInt(m.subj6) || 0;
        const s7 = parseInt(m.subj7) || 0;
        const s8 = parseInt(m.subj8) || 0;

        const isEntered = m.subj1 !== '' || m.subj2 !== '' || m.subj3 !== '' || m.subj4 !== '' ||
            m.subj5 !== '' || m.subj6 !== '' || m.subj7 !== '' || m.subj8 !== '' ||
            m.eng !== '' || m.urdu !== '' || m.math !== '' || m.sci !== '';

        if (isEntered) {
            hasData = true;
            const obtained = s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8;
            const total = 800; // 8 subjects * 100
            const percentage = ((obtained / total) * 100).toFixed(1);
            const gradeInfo = calculateGrade(percentage);

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${std.rollNumber}</strong></td>
                <td>
                    <div style="display:flex; align-items:center; gap: 0.5rem;">
                        <img src="${std.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(std.name)}&background=39B8FF&color=fff`}" style="width: 30px; height: 30px; border-radius: 50%;">
                        ${std.name}
                    </div>
                </td>
                <td>${total}</td>
                <td><strong>${obtained}</strong></td>
                <td>${percentage}%</td>
                <td><span class="badge" style="background: ${gradeInfo.col}; color: #fff;">${gradeInfo.grd}</span></td>
                <td>
                    <button class="btn btn-secondary" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;" 
                        onclick="viewStudentReport('${std.id}', '${std.name}', '${std.rollNumber}', ${s1}, ${s2}, ${s3}, ${s4}, ${s5}, ${s6}, ${s7}, ${s8}, ${obtained}, ${percentage}, '${gradeInfo.grd}')">
                        <i class="fas fa-eye"></i> View Card
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        }
    });

    if (!hasData) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 2rem;">No marks entered for this term yet. Enter marks first.</td></tr>`;
    }
}

function viewStudentReport(id, name, roll, s1, s2, s3, s4, s5, s6, s7, s8, obt, perc, grd) {
    const term = document.getElementById('viewTermFilter').value;

    const photoUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4318FF&color=fff&size=200`;

    // Dynamic watermark based on grade
    const watermarkText = grd === 'F' ? 'FAILED' : 'PASSED';
    const watermarkColor = grd === 'F' ? 'rgba(238, 93, 80, 0.05)' : 'rgba(67, 24, 255, 0.03)';
    const gradeColor = grd === 'F' ? 'var(--danger)' : 'var(--success)';

    document.getElementById('reportModalBody').innerHTML = `
        <div style="padding: 1.5rem;">
            <button class="btn btn-primary" style="margin-bottom: 1rem;" onclick="window.print()">
                <i class="fas fa-print"></i> Print Official Report
            </button>
            
            <div class="result-card-container">
                <div class="result-watermark" style="color: ${watermarkColor};">${watermarkText}</div>
                
                <div class="result-header">
                    <i class="fas fa-school" style="font-size: 2.5rem; color: var(--primary-color); margin-bottom: 0.5rem;"></i>
                    <h1>BEF community school Rakhni</h1>
                    <p>Official Progress Report • Academic Session 2025-2026</p>
                </div>

                <div class="student-details-grid">
                    <img src="${photoUrl}" style="width: 100px; height: 100px; border-radius: 12px; object-fit: cover; border: 3px solid #fff; box-shadow: var(--card-shadow);" alt="Student Photo">
                    <div class="student-details-info">
                        <div class="detail-item">
                            <span>Student Name</span>
                            <strong>${name}</strong>
                        </div>
                        <div class="detail-item">
                            <span>Roll Number</span>
                            <strong>${roll}</strong>
                        </div>
                        <div class="detail-item">
                            <span>Class / Grade</span>
                            <strong>${document.getElementById('viewClassFilter').value}</strong>
                        </div>
                        <div class="detail-item">
                            <span>Examination Term</span>
                            <strong>${term}</strong>
                        </div>
                    </div>
                </div>
                
                <table class="modern-table" style="position: relative; z-index: 1; background: rgba(255,255,255,0.9); box-shadow: inset 0 0 10px rgba(0,0,0,0.02);">
                    <thead>
                        <tr style="background: var(--primary-color);">
                            <th style="color: #fff;">Subjects</th>
                            <th style="color: #fff; text-align: center;">Maximum Marks</th>
                            <th style="color: #fff; text-align: center;">Marks Obtained</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr><td><strong>${customSubjects.subj1}</strong></td><td style="text-align: center;">100</td><td style="text-align: center; font-weight: 600;">${s1}</td></tr>
                        <tr><td><strong>${customSubjects.subj2}</strong></td><td style="text-align: center;">100</td><td style="text-align: center; font-weight: 600;">${s2}</td></tr>
                        <tr><td><strong>${customSubjects.subj3}</strong></td><td style="text-align: center;">100</td><td style="text-align: center; font-weight: 600;">${s3}</td></tr>
                        <tr><td><strong>${customSubjects.subj4}</strong></td><td style="text-align: center;">100</td><td style="text-align: center; font-weight: 600;">${s4}</td></tr>
                        <tr><td><strong>${customSubjects.subj5}</strong></td><td style="text-align: center;">100</td><td style="text-align: center; font-weight: 600;">${s5}</td></tr>
                        <tr><td><strong>${customSubjects.subj6}</strong></td><td style="text-align: center;">100</td><td style="text-align: center; font-weight: 600;">${s6}</td></tr>
                        <tr><td><strong>${customSubjects.subj7}</strong></td><td style="text-align: center;">100</td><td style="text-align: center; font-weight: 600;">${s7}</td></tr>
                        <tr><td><strong>${customSubjects.subj8}</strong></td><td style="text-align: center;">100</td><td style="text-align: center; font-weight: 600;">${s8}</td></tr>
                    </tbody>
                </table>
                
                <div class="result-metrics">
                    <div class="metric-box">
                        <span style="display: block; font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Total Marks</span>
                        <h2 style="color: var(--primary-color); margin-top: 0.3rem;">${obt} <span style="font-size: 1rem; color: var(--text-muted);">/ 800</span></h2>
                    </div>
                    <div class="metric-box">
                        <span style="display: block; font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Percentage</span>
                        <h2 style="color: var(--primary-color); margin-top: 0.3rem;">${perc}%</h2>
                    </div>
                    <div class="metric-box grade-bg" style="${grd === 'F' ? 'border-left-color: var(--danger); background: linear-gradient(to right, rgba(238, 93, 80, 0.05), transparent);' : ''}">
                        <span style="display: block; font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Overall Grade</span>
                        <h2 style="color: ${gradeColor}; margin-top: 0.3rem;">${grd}</h2>
                    </div>
                </div>

                <div class="signatures">
                    <div class="sig-line">Class Teacher</div>
                    <div class="sig-line">Headmaster / Principal</div>
                </div>
            </div>
        </div>
    `;

    openModal('reportModalOverlay');
}
