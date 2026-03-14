/**
 * Teacher Management Logic
 */

let teachersData = [];

document.addEventListener('DOMContentLoaded', () => {
    initMockTeachers();
    renderTeachers();

    const form = document.getElementById('teacherForm');
    if (form) {
        form.addEventListener('submit', handleTeacherFormSubmit);
    }

    const searchInput = document.getElementById('searchTeacher');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            renderTeachers(e.target.value);
        });
    }
});

function initMockTeachers() {
    // Only admins should really be interacting to mutate, although view logic is handled.
    // For local data:
    const saved = localStorage.getItem('sms_teachers');
    if (saved) {
        teachersData = JSON.parse(saved);
    } else {
        teachersData = [
            {
                id: generateId('TCH'),
                name: 'Tariq Mehmood',
                subject: 'Mathematics',
                phone: '0333-9876543',
                address: 'Street 5, Tech Town, Rakhni',
                photoUrl: '',
                documents: []
            },
            {
                id: generateId('TCH'),
                name: 'Aisha Bibi',
                subject: 'English',
                phone: '0345-1122334',
                address: 'House 12, Iqbal Colony, Rakhni',
                photoUrl: '',
                documents: []
            }
        ];
        saveTeachersToLocalStorage();
    }
}

function saveTeachersToLocalStorage() {
    localStorage.setItem('sms_teachers', JSON.stringify(teachersData));
}

function renderTeachers(filterText = '') {
    const tbody = document.getElementById('teacherTableBody');
    const noData = document.getElementById('noDataMessage');
    if (!tbody) return;

    tbody.innerHTML = '';

    const filtered = teachersData.filter(t => {
        const text = filterText.toLowerCase();
        return t.name.toLowerCase().includes(text) ||
            t.subject.toLowerCase().includes(text);
    });

    if (filtered.length === 0) {
        noData.classList.remove('hidden');
    } else {
        noData.classList.add('hidden');

        filtered.forEach(t => {
            const tr = document.createElement('tr');
            const photoFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(t.name)}&background=7551FF&color=fff`;

            tr.innerHTML = `
                <td>
                    <div style="display:flex; align-items:center; gap: 1rem;">
                        <img src="${photoFallback}" alt="Photo" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                        <strong>${t.name}</strong>
                    </div>
                </td>
                <td><span class="badge badge-success">${t.subject}</span></td>
                <td>${t.phone}</td>
                <td>${t.address}</td>
                <td>
                    ${t.documents && t.documents.length > 0
                    ? `<span class="badge badge-info" style="cursor: pointer;" onclick="editTeacher('${t.id}')">${t.documents.length} Docs <i class="fas fa-paperclip"></i></span>`
                    : `<span style="font-size: 0.8rem; color: var(--text-muted);">No docs</span>`}
                </td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn-icon" style="background: rgba(57, 184, 255, 0.1); color: var(--info);" onclick="editTeacher('${t.id}')" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon" style="background: rgba(238, 93, 80, 0.1); color: var(--danger);" onclick="deleteTeacher('${t.id}')" title="Delete">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

function openTeacherModal() {
    document.getElementById('teacherForm').reset();
    document.getElementById('teacherId').value = '';
    document.getElementById('teacherPhotoDataUrl').value = '';
    const imgPreview = document.getElementById('teacherPhotoPreview');
    if (imgPreview) {
        imgPreview.src = '';
        imgPreview.style.display = 'none';
    }
    document.getElementById('modalTitle').innerText = 'Register Teacher';
    document.getElementById('saveTeacherBtn').innerText = 'Save Staff';
    openModal('teacherModalOverlay');
}

function handleTeacherFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('teacherId').value;
    const name = document.getElementById('teacherName').value;
    const subject = document.getElementById('subject').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const photoUrl = document.getElementById('teacherPhotoDataUrl').value;
    const documents = [...currentTeacherDocs];

    if (id) {
        const index = teachersData.findIndex(t => t.id === id);
        if (index > -1) {
            const updatedPhotoUrl = photoUrl || teachersData[index].photoUrl;
            teachersData[index] = { ...teachersData[index], name, subject, phone, address, photoUrl: updatedPhotoUrl, documents };
            showNotification('Teacher updated successfully!', 'success');
        }
    } else {
        teachersData.push({
            id: generateId('TCH'),
            name, subject, phone, address, photoUrl, documents
        });
        showNotification('Teacher added successfully!', 'success');
    }

    saveTeachersToLocalStorage();
    renderTeachers();
    closeModal('teacherModalOverlay');
}

function editTeacher(id) {
    const t = teachersData.find(t => t.id === id);
    if (!t) return;

    document.getElementById('teacherId').value = t.id;
    document.getElementById('teacherName').value = t.name;
    document.getElementById('subject').value = t.subject;
    document.getElementById('phone').value = t.phone;
    document.getElementById('address').value = t.address;
    document.getElementById('teacherPhotoDataUrl').value = '';

    currentTeacherDocs = t.documents ? [...t.documents] : [];
    renderTeacherDocsList();
    document.getElementById('docNameInput').value = '';
    document.getElementById('docFileInput').value = '';

    const imgPreview = document.getElementById('teacherPhotoPreview');
    if (t.photoUrl) {
        imgPreview.src = t.photoUrl;
        imgPreview.style.display = 'block';
    } else {
        imgPreview.style.display = 'none';
        imgPreview.src = '';
    }

    document.getElementById('modalTitle').innerText = 'Edit Teacher Profile';
    document.getElementById('saveTeacherBtn').innerText = 'Update Changes';

    openModal('teacherModalOverlay');
}

function deleteTeacher(id) {
    if (confirm('Are you sure you want to permanently delete this teacher record?')) {
        teachersData = teachersData.filter(t => t.id !== id);
        saveTeachersToLocalStorage();
        renderTeachers();
        showNotification('Teacher record removed.', 'success');
    }
}

// ---- Document Management Logic ----
let currentTeacherDocs = [];

function addTeacherDocument() {
    const nameInput = document.getElementById('docNameInput');
    const fileInput = document.getElementById('docFileInput');
    if (!nameInput.value || !fileInput.files.length) {
        showNotification('Please provide a document name and select a file.', 'error');
        return;
    }

    const file = fileInput.files[0];
    const reader = new FileReader();
    reader.onload = function (e) {
        currentTeacherDocs.push({
            name: nameInput.value,
            url: e.target.result,
            fileName: file.name
        });
        nameInput.value = '';
        fileInput.value = '';
        renderTeacherDocsList();
    };
    reader.readAsDataURL(file);
}

function removeTeacherDocument(index) {
    currentTeacherDocs.splice(index, 1);
    renderTeacherDocsList();
}

function renderTeacherDocsList() {
    const list = document.getElementById('teacherDocsList');
    if (!list) return;
    list.innerHTML = '';
    currentTeacherDocs.forEach((doc, i) => {
        list.innerHTML += `
            <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.05); padding: 0.5rem 1rem; border-radius: 4px;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-file-alt" style="color: var(--primary-color);"></i>
                    <strong>${doc.name}</strong> 
                    <span style="font-size: 0.75rem; color: var(--text-muted);">(${doc.fileName || 'document'})</span>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                    <a href="${doc.url}" download="${doc.fileName || doc.name}" class="btn-icon" style="color: var(--info); background: transparent;" title="Download"><i class="fas fa-download"></i></a>
                    <button type="button" class="btn-icon" style="color: var(--danger); background: transparent;" onclick="removeTeacherDocument(${i})" title="Remove"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;
    });
}
