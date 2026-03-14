/**
 * Reports Generation Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initial UI Setup if needed
});

function toggleReportOptions() {
    const rType = document.getElementById('reportType').value;
    const termFilter = document.getElementById('termFilterGroup');

    if (rType === 'exam_results') {
        termFilter.style.display = 'block';
    } else {
        termFilter.style.display = 'none';
    }
}

function generateReport() {
    const rType = document.getElementById('reportType').value;
    const rClass = document.getElementById('reportClass').value;
    const rTerm = document.getElementById('reportTerm').value;

    const studentsData = JSON.parse(localStorage.getItem('sms_students') || '[]');
    const container = document.getElementById('reportDynamicContent');

    let filteredStudents = studentsData;
    if (rClass !== 'all') {
        filteredStudents = studentsData.filter(s => s.class === rClass);
    }

    // Header for Report
    let html = `
        <div class="report-header">
            <div>
                <h3 style="margin:0;">${getReportTitle(rType)}</h3>
                <p style="margin: 0; font-size: 0.9rem; color: #666;">Generated on: ${new Date().toLocaleDateString()}</p>
            </div>
            <div style="text-align: right;">
                <p style="margin: 0; font-weight: 600;">Class: ${rClass === 'all' ? 'All Classes' : rClass}</p>
                ${rType === 'exam_results' ? `<p style="margin:0;">Term: ${rTerm}</p>` : ''}
            </div>
        </div>
    `;

    // Switch between types
    switch (rType) {
        case 'student_list':
            html += generateStudentListTable(filteredStudents);
            break;
        case 'attendance_summary':
            html += generateAttendanceSummaryTable(filteredStudents);
            break;
        case 'exam_results':
            html += generateExamSummaryTable(filteredStudents, rClass, rTerm);
            break;
    }

    container.innerHTML = html;
}

function getReportTitle(type) {
    if (type === 'student_list') return 'Student Directory Report';
    if (type === 'attendance_summary') return 'Student Attendance Summary';
    if (type === 'exam_results') return 'Academic Performance Report';
    return 'Report';
}

function generateStudentListTable(students) {
    if (students.length === 0) return `<p style="text-align:center; padding: 2rem;">No students exist for these filters.</p>`;

    let html = `
        <table class="modern-table">
            <thead>
                <tr>
                    <th>Roll #</th>
                    <th>Student Name</th>
                    <th>Father Name</th>
                    <th>Class</th>
                    <th>DOB</th>
                    <th>Phone</th>
                </tr>
            </thead>
            <tbody>
    `;

    students.forEach(s => {
        html += `
            <tr>
                <td>${s.rollNumber}</td>
                <td><strong>${s.name}</strong></td>
                <td>${s.fatherName}</td>
                <td>${s.class} (${s.section})</td>
                <td>${s.dob}</td>
                <td>${s.phone}</td>
            </tr>
        `;
    });

    html += `</tbody></table>
        <div style="margin-top: 1rem; color: #666; font-size: 0.9rem;">Total Students: ${students.length}</div>
    `;
    return html;
}

function generateAttendanceSummaryTable(students) {
    if (students.length === 0) return `<p style="text-align:center; padding: 2rem;">No students exist for these filters.</p>`;

    const attData = JSON.parse(localStorage.getItem('sms_attendance') || '{}');
    const dates = Object.keys(attData);

    let html = `
        <table class="modern-table">
            <thead>
                <tr>
                    <th>Roll #</th>
                    <th>Student Name</th>
                    <th>Class</th>
                    <th>Total Days Tracked</th>
                    <th>Days Present</th>
                    <th>Presents %</th>
                </tr>
            </thead>
            <tbody>
    `;

    students.forEach(s => {
        let totalTracked = 0;
        let presentCount = 0;

        dates.forEach(d => {
            const state = attData[d].students[s.id];
            if (state) {
                totalTracked++;
                if (state === 'present') presentCount++;
            }
        });

        const perc = totalTracked === 0 ? 0 : Math.round((presentCount / totalTracked) * 100);

        html += `
            <tr>
                <td>${s.rollNumber}</td>
                <td><strong>${s.name}</strong></td>
                <td>${s.class}</td>
                <td>${totalTracked}</td>
                <td>${presentCount}</td>
                <td>${totalTracked > 0 ? perc + '%' : 'N/A'}</td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    return html;
}

function generateExamSummaryTable(students, reqClass, reqTerm) {
    if (reqClass === 'all') {
        return `<div class="badge badge-warning" style="padding: 1rem;"><i class="fas fa-exclamation-triangle"></i> Please select a specific Class to view Exam Results.</div>`;
    }

    if (students.length === 0) return `<p style="text-align:center;">No students exist for this class.</p>`;

    const resData = JSON.parse(localStorage.getItem('sms_results') || '{}');
    const recKey = `${reqTerm}_${reqClass}`;
    const termRecords = resData[recKey] || {};

    let html = `
        <table class="modern-table">
            <thead>
                <tr>
                    <th>Roll #</th>
                    <th>Student Name</th>
                    <th>English</th>
                    <th>Urdu</th>
                    <th>Math</th>
                    <th>Science</th>
                    <th>Total</th>
                    <th>%</th>
                    <th>Grade</th>
                </tr>
            </thead>
            <tbody>
    `;

    students.forEach(s => {
        const m = termRecords[s.id] || { eng: '-', urdu: '-', math: '-', sci: '-' };

        let obtained = '-';
        let percentage = '-';
        let grade = '-';

        if (m.eng !== '-' && m.eng !== '') {
            const e = parseInt(m.eng) || 0;
            const u = parseInt(m.urdu) || 0;
            const mt = parseInt(m.math) || 0;
            const sc = parseInt(m.sci) || 0;
            const obt = e + u + mt + sc;
            const perc = (obt / 400) * 100;

            obtained = obt;
            percentage = perc.toFixed(1) + '%';

            if (perc >= 80) grade = 'A+';
            else if (perc >= 70) grade = 'A';
            else if (perc >= 60) grade = 'B';
            else if (perc >= 50) grade = 'C';
            else if (perc >= 40) grade = 'D';
            else grade = 'F';
        }

        html += `
            <tr>
                <td>${s.rollNumber}</td>
                <td><strong>${s.name}</strong></td>
                <td>${m.eng === '' ? '-' : m.eng}</td>
                <td>${m.urdu === '' ? '-' : m.urdu}</td>
                <td>${m.math === '' ? '-' : m.math}</td>
                <td>${m.sci === '' ? '-' : m.sci}</td>
                <td><strong>${obtained}</strong></td>
                <td>${percentage}</td>
                <td><strong>${grade}</strong></td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    return html;
}
