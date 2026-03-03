// Doctor Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    let currentUser = null;
    let currentDoctor = null;
    let approvedPatients = [];

    // Initialize dashboard
    initializeDashboard();

    async function initializeDashboard() {
        try {
            await loadCurrentUser();
            await loadDoctorData();
            await loadApprovedAccess();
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

    async function loadDoctorData() {
        if (!currentUser) return;

        try {
            const response = await fetch(`/api/doctors/${currentUser.user_id}`);
            const doctorData = await response.json();

            currentDoctor = doctorData;
            document.getElementById('doctorName').textContent = `Welcome back, ${doctorData.name}!`;
        } catch (error) {
            console.error('Failed to load doctor data:', error);
            showToast('Failed to load doctor data', 'error');
        }
    }

    async function loadApprovedAccess() {
        if (!currentUser) return;

        try {
            const response = await fetch(`/api/doctors/${currentUser.user_id}/approved-access`);
            const approvedAccess = await response.json();

            approvedPatients = approvedAccess;
            updateApprovedAccessList(approvedAccess);
        } catch (error) {
            console.error('Failed to load approved access:', error);
        }
    }

    function updateApprovedAccessList(accessList) {
        const accessListEl = document.getElementById('approvedAccessList');

        if (accessList.length === 0) {
            accessListEl.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-user-friends"></i>
                    <h3>No Approved Access</h3>
                    <p>No patients have approved your access requests yet. Search for patients and request access to their records.</p>
                </div>
            `;
            return;
        }

        accessListEl.innerHTML = accessList.map(access => `
            <div class="approved-access-item">
                <div class="approved-access-header">
                    <div class="patient-info">
                        <div class="patient-name">${access.patient?.name || 'Unknown Patient'}</div>
                        <div class="patient-id">ID: ${access.patient?.id || 'N/A'}</div>
                    </div>
                    <div class="status-badge status-badge--approved">
                        APPROVED
                    </div>
                </div>
                <div class="access-info">
                    <p><strong>Purpose:</strong> ${access.purpose}</p>
                    <p><strong>Approved:</strong> ${formatDate(access.approvedDate)}</p>
                    <p><strong>Expires:</strong> ${formatDate(access.expiryDate)}</p>
                </div>
                <div class="access-actions">
                    <button class="btn btn--primary" onclick="viewPatientRecords('${access.patientId}')">
                        <i class="fas fa-folder-open"></i>
                        Access Records
                    </button>
                    <button class="btn btn--secondary" onclick="createRecordForPatient('${access.patientId}')">
                        <i class="fas fa-plus"></i>
                        Add Record
                    </button>
                </div>
            </div>
        `).join('');
    }

    function setupEventListeners() {
        // Search functionality
        const searchBtn = document.getElementById('searchBtn');
        const patientSearch = document.getElementById('patientSearch');

        if (searchBtn) {
            searchBtn.addEventListener('click', performPatientSearch);
        }

        if (patientSearch) {
            patientSearch.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    performPatientSearch();
                }
            });
        }

        // Modal functionality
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

        // Character count
        const descriptionField = document.getElementById('doctorRecordDescription');
        const charCountEl = document.getElementById('doctorCharCount');
        if (descriptionField && charCountEl) {
            descriptionField.addEventListener('input', function() {
                charCountEl.textContent = this.value.length;
            });
        }
    }

    async function performPatientSearch() {
        const query = document.getElementById('patientSearch').value.trim();

        if (!currentUser) return;

        try {
            const response = await fetch(`/api/doctors/${currentUser.user_id}/patients/search?q=${encodeURIComponent(query)}`);
            const patients = await response.json();

            updateSearchResults(patients);
        } catch (error) {
            console.error('Failed to search patients:', error);
            showToast('Failed to search patients', 'error');
        }
    }

    function updateSearchResults(patients) {
        const resultsEl = document.getElementById('patientSearchResults');

        if (patients.length === 0) {
            resultsEl.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>No Patients Found</h3>
                    <p>No patients match your search criteria. Try a different search term.</p>
                </div>
            `;
            return;
        }

        resultsEl.innerHTML = patients.map(patient => `
            <div class="patient-search-item">
                <div class="patient-search-header">
                    <div class="patient-search-info">
                        <div class="patient-search-name">${patient.name}</div>
                        <div class="patient-search-id">ID: ${patient.id}</div>
                    </div>
                    <div class="status-badge status-badge--${patient.access_status || 'none'}">
                        ${(patient.access_status || 'none').toUpperCase()}
                    </div>
                </div>
                <div class="patient-search-actions">
                    ${patient.access_status === 'none' ? `
                        <button class="btn btn--primary btn--sm" onclick="requestAccess('${patient.id}')">
                            <i class="fas fa-key"></i>
                            Request Access
                        </button>
                    ` : patient.access_status === 'approved' ? `
                        <button class="btn btn--success btn--sm" onclick="viewPatientRecords('${patient.id}')">
                            <i class="fas fa-folder-open"></i>
                            Access Records
                        </button>
                        <button class="btn btn--secondary btn--sm" onclick="createRecordForPatient('${patient.id}')">
                            <i class="fas fa-plus"></i>
                            Add Record
                        </button>
                    ` : `
                        <span class="text-muted">Access ${patient.access_status}</span>
                    `}
                </div>
            </div>
        `).join('');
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
            const charCount = document.getElementById('doctorCharCount');
            if (charCount) charCount.textContent = '0';

            // Clear error messages
            const errorElements = form.querySelectorAll('.error-message');
            errorElements.forEach(el => el.textContent = '');
        }
    }

    async function handleCreateRecord(e) {
        e.preventDefault();

        if (!currentUser) {
            showToast('User session not found', 'error');
            return;
        }

        const patientId = document.getElementById('patientSelect')?.value || document.getElementById('currentPatientId')?.value;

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
        if (!formData.patientId) {
            showToast('Patient selection is required', 'error');
            return;
        }

        if (!formData.title) {
            showToast('Record title is required', 'error');
            return;
        }

        if (!formData.type) {
            showToast('Examination type is required', 'error');
            return;
        }

        if (!formData.date) {
            showToast('Examination date is required', 'error');
            return;
        }

        if (!formData.description) {
            showToast('Medical notes are required', 'error');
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
            } else {
                showToast(result.error || 'Failed to create record', 'error');
            }
        } catch (error) {
            console.error('Failed to create record:', error);
            showToast('Failed to create record. Please try again.', 'error');
        }
    }

    // Global functions
    window.requestAccess = async function(patientId) {
        try {
            const response = await fetch('/api/doctors/access-requests', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    patientId: patientId,
                    doctorId: currentUser.user_id,
                    purpose: 'Medical consultation and treatment planning',
                    urgency: 'Routine'
                })
            });

            const result = await response.json();

            if (result.success) {
                showToast('Access request sent successfully!');
                performPatientSearch(); // Refresh search results
            } else {
                showToast(result.error || 'Failed to request access', 'error');
            }
        } catch (error) {
            console.error('Failed to request access:', error);
            showToast('Failed to request access', 'error');
        }
    };

    window.viewPatientRecords = function(patientId) {
        window.location.href = `/doctor/patients/${patientId}`;
    };

    window.createRecordForPatient = function(patientId) {
        // Populate patient select
        const patientSelect = document.getElementById('patientSelect');
        if (patientSelect) {
            // Clear and populate with approved patients
            patientSelect.innerHTML = '<option value="">Select patient</option>' +
                approvedPatients.map(access => `
                    <option value="${access.patientId}" ${access.patientId === patientId ? 'selected' : ''}>
                        ${access.patient?.name || 'Unknown'} (${access.patientId})
                    </option>
                `).join('');
        }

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