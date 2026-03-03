// Doctor Patient View JavaScript
document.addEventListener('DOMContentLoaded', function() {
    let currentUser = null;
    let currentPatient = null;
    let patientRecords = [];

    // Get patient ID from URL or element
    const patientId = document.getElementById('currentPatientId')?.value || 
                     window.location.pathname.split('/').pop();

    // Initialize page
    initializePatientView();

    async function initializePatientView() {
        try {
            await loadCurrentUser();
            await loadPatientRecords();
            setupEventListeners();
        } catch (error) {
            console.error('Failed to initialize patient view:', error);
            showToast('Failed to load patient data', 'error');
        }
    }

    async function loadCurrentUser() {
        try {
            const response = await fetch('/api/auth/session');
            const sessionData = await response.json();

            if (sessionData.authenticated && sessionData.user_type === 'doctor') {
                currentUser = sessionData;
                document.getElementById('userName').textContent = `Doctor: ${sessionData.user_id}`;
            } else {
                window.location.href = '/doctor/login';
                return;
            }
        } catch (error) {
            console.error('Failed to load user session:', error);
            window.location.href = '/doctor/login';
        }
    }

    async function loadPatientRecords() {
        if (!currentUser || !patientId) return;

        try {
            const response = await fetch(`/api/doctors/${currentUser.user_id}/patients/${patientId}/records`);
            const data = await response.json();

            if (data.patient && data.records) {
                currentPatient = data.patient;
                patientRecords = data.records;

                updatePatientInfo(data.patient);
                updateRecordsList(data.records);
            } else {
                throw new Error(data.error || 'Failed to load patient records');
            }
        } catch (error) {
            console.error('Failed to load patient records:', error);
            showToast('Failed to load patient records. You may not have access.', 'error');
            setTimeout(() => {
                window.location.href = '/doctor/dashboard';
            }, 2000);
        }
    }

    function updatePatientInfo(patient) {
        const patientInfoEl = document.getElementById('patientInfo');

        patientInfoEl.innerHTML = `
            <div class="patient-info-header">
                <div class="patient-details">
                    <h2>${patient.name}</h2>
                    <div class="patient-meta">
                        <div class="patient-meta-item">
                            <i class="fas fa-id-card"></i>
                            <span>ID: ${patient.id}</span>
                        </div>
                        <div class="patient-meta-item">
                            <i class="fas fa-birthday-cake"></i>
                            <span>DOB: ${formatDate(patient.dateOfBirth)}</span>
                        </div>
                        <div class="patient-meta-item">
                            <i class="fas fa-phone"></i>
                            <span>${patient.phone}</span>
                        </div>
                        <div class="patient-meta-item">
                            <i class="fas fa-envelope"></i>
                            <span>${patient.email}</span>
                        </div>
                        <div class="patient-meta-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${patient.address}</span>
                        </div>
                        <div class="patient-meta-item">
                            <i class="fas fa-user-friends"></i>
                            <span>Emergency: ${patient.emergencyContact}</span>
                        </div>
                    </div>
                </div>
                <div class="access-badge">
                    <i class="fas fa-check-circle"></i>
                    <span>Authorized Access</span>
                </div>
            </div>
        `;
    }

    function updateRecordsList(records) {
        const recordsListEl = document.getElementById('patientRecordsList');

        if (records.length === 0) {
            recordsListEl.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-file-medical"></i>
                    <h3>No Medical Records</h3>
                    <p>This patient doesn't have any medical records yet.</p>
                </div>
            `;
            return;
        }

        recordsListEl.innerHTML = `
            <h2>Medical Records (${records.length})</h2>
            <div class="records-list">
                ${records.map(record => `
                    <div class="record-item">
                        <div class="record-header">
                            <h3 class="record-title">${record.title}</h3>
                            <div class="record-type-badge">
                                <i class="fas fa-file-medical"></i>
                                ${record.type}
                            </div>
                        </div>
                        <div class="record-meta">
                            <div class="record-meta-item">
                                <i class="fas fa-calendar"></i>
                                ${formatDate(record.date)}
                            </div>
                            <div class="record-meta-item">
                                <i class="fas fa-user-md"></i>
                                ${record.doctor}
                            </div>
                            <div class="record-meta-item">
                                <i class="fas fa-hospital"></i>
                                ${record.hospital || 'N/A'}
                            </div>
                            <div class="record-meta-item">
                                <i class="fas fa-file-alt"></i>
                                ${record.fileSize}
                            </div>
                        </div>
                        <div class="record-description">
                            ${record.description}
                        </div>
                        <div class="record-creator">
                            <i class="fas fa-${record.createdByType === 'doctor' ? 'user-md' : 'user'}"></i>
                            Created by: ${record.createdByName} (${record.createdByType})
                            <span class="record-date">on ${formatDate(record.uploadDate)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    function setupEventListeners() {
        // Create record button
        const createRecordBtn = document.getElementById('createRecordBtn');
        if (createRecordBtn) {
            createRecordBtn.addEventListener('click', openCreateRecordModal);
        }

        // Modal close buttons
        const closeModalBtns = document.querySelectorAll('.modal-close');
        closeModalBtns.forEach(btn => {
            btn.addEventListener('click', closeModals);
        });

        // Create record form
        const createRecordForm = document.getElementById('createRecordForm');
        if (createRecordForm) {
            createRecordForm.addEventListener('submit', handleCreateRecord);
        }

        // Clear form button
        const clearFormBtn = document.getElementById('clearDoctorFormBtn');
        if (clearFormBtn) {
            clearFormBtn.addEventListener('click', clearCreateRecordForm);
        }
    }

    function openCreateRecordModal() {
        // Set today's date as default
        const today = new Date().toISOString().split('T')[0];
        const dateField = document.getElementById('doctorExamDate');
        if (dateField) {
            dateField.value = today;
        }

        // Open modal
        const modal = document.getElementById('createRecordModal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    function closeModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.classList.add('hidden');
        });
        clearCreateRecordForm();
    }

    function clearCreateRecordForm() {
        const form = document.getElementById('createRecordForm');
        if (form) {
            form.reset();
        }
    }

    async function handleCreateRecord(e) {
        e.preventDefault();

        if (!currentUser || !patientId) {
            showToast('Missing required information', 'error');
            return;
        }

        const formData = {
            patientId: patientId,
            doctorId: currentUser.user_id,
            title: document.getElementById('doctorRecordTitle').value.trim(),
            type: document.getElementById('doctorExaminationType').value,
            date: document.getElementById('doctorExamDate').value,
            description: document.getElementById('doctorRecordDescription').value.trim(),
            files: [],
            fileSize: '0 MB'
        };

        // Validation
        if (!formData.title || !formData.type || !formData.date || !formData.description) {
            showToast('Please fill in all required fields', 'error');
            return;
        }

        try {
            const response = await fetch('/api/doctors/records', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.success) {
                showToast('Medical record created successfully!');
                closeModals();
                await loadPatientRecords(); // Refresh records
            } else {
                showToast(result.error || 'Failed to create record', 'error');
            }
        } catch (error) {
            console.error('Failed to create record:', error);
            showToast('Failed to create record. Please try again.', 'error');
        }
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    function showToast(message, type = 'success') {
        const toast = document.getElementById('successToast') || createToast();
        const messageEl = toast.querySelector('.toast-message') || toast;

        messageEl.textContent = message;
        toast.classList.remove('hidden');

        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }

    function createToast() {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-check-circle"></i>
                <span class="toast-message"></span>
            </div>
        `;
        document.body.appendChild(toast);
        return toast;
    }
});