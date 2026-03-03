// Patient Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    let currentUser = null;
    let currentPatient = null;

    // Initialize dashboard
    initializeDashboard();

    async function initializeDashboard() {
        try {
            await loadCurrentUser();
            await loadPatientData();
            await loadDoctors();
            setupEventListeners();
        } catch (error) {
            console.error('Failed to initialize dashboard:', error);
            showToast('Failed to load dashboard data', 'error');
        }
    }

    async function loadCurrentUser() {
        try {
            const response = await fetch('/api/auth/session');
            const sessionData = await response.json();

            if (sessionData.authenticated && sessionData.user_type === 'patient') {
                currentUser = sessionData;
                document.getElementById('userName').textContent = `Patient: ${sessionData.user_id}`;
            } else {
                window.location.href = '/patient/login';
                return;
            }
        } catch (error) {
            console.error('Failed to load user session:', error);
            window.location.href = '/patient/login';
        }
    }

    async function loadPatientData() {
        if (!currentUser) return;

        try {
            const response = await fetch(`/api/patients/${currentUser.user_id}`);
            const patientData = await response.json();

            currentPatient = patientData;
            updateDashboard(patientData);
        } catch (error) {
            console.error('Failed to load patient data:', error);
            showToast('Failed to load patient data', 'error');
        }
    }

    function updateDashboard(patient) {
        // Update header
        document.getElementById('patientName').textContent = `Welcome back, ${patient.name}!`;

        // Update stats
        document.getElementById('totalRecords').textContent = patient.records.length;

        // Update records list
        updateRecordsList(patient.records);

        // Load access requests
        loadAccessRequests();
    }

    function updateRecordsList(records) {
        const recordsList = document.getElementById('recordsList');

        if (records.length === 0) {
            recordsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-file-medical"></i>
                    <h3>No Medical Records</h3>
                    <p>You haven't added any medical records yet. Click "Add New Record" to get started.</p>
                </div>
            `;
            return;
        }

        recordsList.innerHTML = records.map(record => `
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
                    ${record.summary}
                </div>
                <div class="record-creator">
                    <i class="fas fa-${record.createdByType === 'doctor' ? 'user-md' : 'user'}"></i>
                    Created by: ${record.createdByName} (${record.createdByType})
                    <span class="record-date">on ${formatDate(record.uploadDate)}</span>
                </div>
            </div>
        `).join('');
    }

    async function loadAccessRequests() {
        if (!currentUser) return;

        try {
            const response = await fetch(`/api/patients/${currentUser.user_id}/access-requests`);
            const requests = await response.json();

            updateAccessRequestsList(requests);

            // Update pending requests count
            const pendingCount = requests.filter(req => req.status === 'pending').length;
            document.getElementById('pendingRequests').textContent = pendingCount;

            // Update approved access count
            const approvedCount = requests.filter(req => req.status === 'approved').length;
            document.getElementById('approvedAccess').textContent = approvedCount;

        } catch (error) {
            console.error('Failed to load access requests:', error);
        }
    }

    function updateAccessRequestsList(requests) {
        const requestsList = document.getElementById('accessRequestsList');

        if (requests.length === 0) {
            requestsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-shield-alt"></i>
                    <h3>No Access Requests</h3>
                    <p>No doctors have requested access to your medical records yet.</p>
                </div>
            `;
            return;
        }

        requestsList.innerHTML = requests.map(request => `
            <div class="access-request-item">
                <div class="access-request-header">
                    <div class="doctor-info">
                        <div class="doctor-name">${request.doctor?.name || 'Unknown Doctor'}</div>
                        <div class="doctor-specialty">${request.doctor?.specialty || 'N/A'} - ${request.doctor?.hospital || 'N/A'}</div>
                        <div class="doctor-hospital">${request.doctor?.credentials || 'N/A'}</div>
                    </div>
                    <div class="status-badge status-badge--${request.status}">
                        ${request.status.toUpperCase()}
                    </div>
                </div>
                <div class="request-details">
                    <div class="request-purpose">
                        <strong>Purpose:</strong> ${request.purpose}
                    </div>
                    <div class="request-meta">
                        <span><strong>Urgency:</strong> ${request.urgency}</span>
                        <span><strong>Requested:</strong> ${formatDate(request.requestDate)}</span>
                        ${request.status === 'approved' ? `<span><strong>Approved:</strong> ${formatDate(request.approvedDate)}</span>` : ''}
                    </div>
                </div>
                ${request.status === 'pending' ? `
                    <div class="request-actions">
                        <button class="btn btn--success btn--sm" onclick="respondToRequest('${request.id}', 'approved')">
                            <i class="fas fa-check"></i>
                            Approve
                        </button>
                        <button class="btn btn--danger btn--sm" onclick="respondToRequest('${request.id}', 'denied')">
                            <i class="fas fa-times"></i>
                            Deny
                        </button>
                    </div>
                ` : ''}
            </div>
        `).join('');
    }

    async function loadDoctors() {
        try {
            const response = await fetch('/api/doctors/');
            const doctors = await response.json();

            const doctorSelect = document.getElementById('attendingDoctor');
            doctorSelect.innerHTML = '<option value="">Select attending doctor</option>' +
                doctors.map(doctor => `
                    <option value="${doctor.id}">${doctor.name} - ${doctor.specialty}</option>
                `).join('');
        } catch (error) {
            console.error('Failed to load doctors:', error);
        }
    }

    function setupEventListeners() {
        // Add record button
        const addRecordBtn = document.getElementById('addRecordBtn');
        if (addRecordBtn) {
            addRecordBtn.addEventListener('click', openAddRecordModal);
        }

        // Modal close buttons
        const closeModalBtns = document.querySelectorAll('.modal-close');
        closeModalBtns.forEach(btn => {
            btn.addEventListener('click', closeModals);
        });

        // Add record form
        const addRecordForm = document.getElementById('addRecordForm');
        if (addRecordForm) {
            addRecordForm.addEventListener('submit', handleAddRecord);
        }

        // Clear form button
        const clearFormBtn = document.getElementById('clearFormBtn');
        if (clearFormBtn) {
            clearFormBtn.addEventListener('click', clearAddRecordForm);
        }

        // Character count
        const descriptionField = document.getElementById('recordDescription');
        const charCountEl = document.getElementById('charCount');
        if (descriptionField && charCountEl) {
            descriptionField.addEventListener('input', function() {
                charCountEl.textContent = this.value.length;
            });
        }

        // File upload
        const fileUploadArea = document.getElementById('fileUploadArea');
        const fileInput = document.getElementById('fileInput');
        if (fileUploadArea && fileInput) {
            fileUploadArea.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', handleFileUpload);
        }
    }

    function openAddRecordModal() {
        const modal = document.getElementById('addRecordModal');
        if (modal) {
            modal.classList.remove('hidden');
            // Set today's date as default
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('examDate').value = today;
        }
    }

    function closeModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.classList.add('hidden');
        });
        clearAddRecordForm();
    }

    function clearAddRecordForm() {
        const form = document.getElementById('addRecordForm');
        if (form) {
            form.reset();
            document.getElementById('charCount').textContent = '0';
            document.getElementById('fileList').innerHTML = '';

            // Clear error messages
            const errorElements = form.querySelectorAll('.error-message');
            errorElements.forEach(el => el.textContent = '');
        }
    }

    async function handleAddRecord(e) {
        e.preventDefault();

        if (!currentUser) {
            showToast('User session not found', 'error');
            return;
        }

        const formData = {
            title: document.getElementById('recordTitle').value.trim(),
            type: document.getElementById('examinationType').value,
            doctorId: document.getElementById('attendingDoctor').value,
            date: document.getElementById('examDate').value,
            description: document.getElementById('recordDescription').value.trim(),
            files: [],
            fileSize: '0 MB'
        };

        // Validation
        if (!formData.title) {
            showError('titleError', 'Record title is required');
            return;
        }

        if (!formData.type) {
            showError('typeError', 'Examination type is required');
            return;
        }

        if (!formData.doctorId) {
            showError('doctorError', 'Attending doctor is required');
            return;
        }

        if (!formData.date) {
            showError('dateError', 'Examination date is required');
            return;
        }

        try {
            const response = await fetch(`/api/patients/${currentUser.user_id}/records`, {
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
                await loadPatientData(); // Refresh data
            } else {
                showToast(result.error || 'Failed to create record', 'error');
            }
        } catch (error) {
            console.error('Failed to create record:', error);
            showToast('Failed to create record. Please try again.', 'error');
        }
    }

    function handleFileUpload(e) {
        const files = Array.from(e.target.files);
        const fileList = document.getElementById('fileList');

        fileList.innerHTML = files.map((file, index) => `
            <div class="file-item">
                <span>${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                <button type="button" class="file-remove" onclick="removeFile(${index})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
    }

    function removeFile(index) {
        const fileInput = document.getElementById('fileInput');
        const dt = new DataTransfer();
        const files = Array.from(fileInput.files);

        files.forEach((file, i) => {
            if (i !== index) {
                dt.items.add(file);
            }
        });

        fileInput.files = dt.files;
        handleFileUpload({ target: fileInput });
    }

    function showError(elementId, message) {
        const errorEl = document.getElementById(elementId);
        if (errorEl) {
            errorEl.textContent = message;
        }
    }

    // Global function for access request responses
    window.respondToRequest = async function(requestId, decision) {
        try {
            const response = await fetch(`/api/patients/access-requests/${requestId}/respond`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ decision })
            });

            const result = await response.json();

            if (result.success) {
                showToast(`Access request ${decision} successfully!`);
                await loadAccessRequests(); // Refresh access requests
            } else {
                showToast(result.error || 'Failed to respond to request', 'error');
            }
        } catch (error) {
            console.error('Failed to respond to request:', error);
            showToast('Failed to respond to request', 'error');
        }
    };

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    function showToast(message, type = 'success') {
        const toast = document.getElementById('successToast');
        const messageEl = document.getElementById('toastMessage');

        if (toast && messageEl) {
            messageEl.textContent = message;
            toast.classList.remove('hidden');

            setTimeout(() => {
                toast.classList.add('hidden');
            }, 3000);
        }
    }
});