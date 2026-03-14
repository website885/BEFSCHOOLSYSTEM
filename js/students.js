/**
 * Student Management Logic
 */

let studentsData = [];

document.addEventListener('DOMContentLoaded', () => {
    initMockStudents();
    renderStudents();

    // Form submission binding
    const form = document.getElementById('studentForm');
    if (form) {
        form.addEventListener('submit', handleStudentFormSubmit);
    }

    // Search binding
    const searchInput = document.getElementById('searchStudent');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            renderStudents(e.target.value);
        });
    }
});

// Initialize dummy data if empty
function initMockStudents() {
    const saved = localStorage.getItem('sms_students');
    if (saved) {
        studentsData = JSON.parse(saved);
    } else {
        studentsData = [
            {
                id: generateId('STD'),
                name: 'Ali Khan',
                fatherName: 'Muhammad Khan',
                class: '5th',
                section: 'A',
                rollNumber: '501',
                dob: '2015-04-12',
                address: 'Main Street, Rakhni',
                phone: '0300-1234567',
                bloodGroup: 'B+',
                nationalId: '12345-1234567-1',
                photoUrl: '' // Empty will use default avatar
            },
            {
                id: generateId('STD'),
                name: 'Sara Ahmed',
                fatherName: 'Ahmed Riaz',
                class: '3rd',
                section: 'B',
                rollNumber: '305',
                dob: '2017-08-22',
                address: 'Block 4, Rakhni',
                phone: '0301-7654321',
                bloodGroup: 'O+',
                nationalId: '12345-7654321-2',
                photoUrl: ''
            }
        ];
        saveToLocalStorage();
    }
}

function saveToLocalStorage() {
    localStorage.setItem('sms_students', JSON.stringify(studentsData));
}

// Render Table
function renderStudents(filterText = '') {
    const tbody = document.getElementById('studentTableBody');
    const noData = document.getElementById('noDataMessage');
    if (!tbody) return;

    tbody.innerHTML = '';

    const filtered = studentsData.filter(std => {
        const text = filterText.toLowerCase();
        return std.name.toLowerCase().includes(text) ||
            std.rollNumber.toLowerCase().includes(text) ||
            std.class.toLowerCase().includes(text);
    });

    if (filtered.length === 0) {
        noData.classList.remove('hidden');
    } else {
        noData.classList.add('hidden');

        filtered.forEach(std => {
            const tr = document.createElement('tr');

            const photoFallback = std.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(std.name)}&background=39B8FF&color=fff`;

            tr.innerHTML = `
                <td><strong>${std.rollNumber}</strong></td>
                <td>
                    <img src="${photoFallback}" alt="Photo" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                </td>
                <td>
                    <div><strong>${std.name}</strong></div>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">${std.fatherName}</div>
                </td>
                <td>
                    <span class="badge badge-info">${std.class} - ${std.section}</span>
                </td>
                <td>${std.phone}</td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn-icon" style="background: rgba(57, 184, 255, 0.1); color: var(--info);" onclick="editStudent('${std.id}')" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon" style="background: rgba(238, 93, 80, 0.1); color: var(--danger);" onclick="deleteStudent('${std.id}')" title="Delete">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

// Form Handlers
function openStudentModal() {
    document.getElementById('studentForm').reset();
    document.getElementById('studentId').value = '';
    document.getElementById('photoDataUrl').value = '';
    const imgPreview = document.getElementById('photoPreview');
    if (imgPreview) {
        imgPreview.src = '';
        imgPreview.style.display = 'none';
    }
    document.getElementById('modalTitle').innerText = 'Record New Student';
    document.getElementById('saveStudentBtn').innerText = 'Save Student';
    openModal('studentModalOverlay');
}

function handleStudentFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('studentId').value;
    const name = document.getElementById('studentName').value;
    const fatherName = document.getElementById('fatherName').value;
    const stdClass = document.getElementById('studentClass').value;
    const section = document.getElementById('studentSection').value;
    const rollNumber = document.getElementById('rollNumber').value;
    const dob = document.getElementById('dob').value;
    const address = document.getElementById('address').value;
    const phone = document.getElementById('phone').value;
    const bloodGroup = document.getElementById('bloodGroup').value;
    const nationalId = document.getElementById('nationalId').value;
    const photoUrl = document.getElementById('photoDataUrl').value;

    if (id) {
        // Edit existing
        const index = studentsData.findIndex(s => s.id === id);
        if (index > -1) {
            const updatedPhotoUrl = photoUrl || studentsData[index].photoUrl;
            studentsData[index] = { ...studentsData[index], name, fatherName, class: stdClass, section, rollNumber, dob, address, phone, bloodGroup, nationalId, photoUrl: updatedPhotoUrl };
            showNotification('Student updated successfully!', 'success');
        }
    } else {
        // Validation for uniqueness (Roll number)
        if (studentsData.some(s => s.rollNumber === rollNumber)) {
            showNotification('Roll number already exists!', 'error');
            return;
        }

        // Add new
        studentsData.push({
            id: generateId('STD'),
            name, fatherName, class: stdClass, section, rollNumber, dob, address, phone, bloodGroup, nationalId, photoUrl
        });
        showNotification('Student added successfully!', 'success');
    }

    saveToLocalStorage();
    renderStudents();
    closeModal('studentModalOverlay');
}

function editStudent(id) {
    const std = studentsData.find(s => s.id === id);
    if (!std) return;

    document.getElementById('studentId').value = std.id;
    document.getElementById('studentName').value = std.name;
    document.getElementById('fatherName').value = std.fatherName;
    document.getElementById('studentClass').value = std.class;
    document.getElementById('studentSection').value = std.section;
    document.getElementById('rollNumber').value = std.rollNumber;
    document.getElementById('dob').value = std.dob;
    document.getElementById('address').value = std.address;
    document.getElementById('phone').value = std.phone;
    document.getElementById('bloodGroup').value = std.bloodGroup || '';
    document.getElementById('nationalId').value = std.nationalId || '';
    document.getElementById('photoDataUrl').value = '';

    const imgPreview = document.getElementById('photoPreview');
    if (std.photoUrl) {
        imgPreview.src = std.photoUrl;
        imgPreview.style.display = 'block';
    } else {
        imgPreview.style.display = 'none';
        imgPreview.src = '';
    }

    document.getElementById('modalTitle').innerText = 'Edit Student Record';
    document.getElementById('saveStudentBtn').innerText = 'Update Changes';

    openModal('studentModalOverlay');
}

function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student record? This action cannot be undone.')) {
        studentsData = studentsData.filter(s => s.id !== id);
        saveToLocalStorage();
        renderStudents();
        showNotification('Student deleted forever.', 'success');
    }
}
