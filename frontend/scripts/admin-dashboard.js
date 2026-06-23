// Check if user is logged in
document.addEventListener('DOMContentLoaded', function() {
    const token = localStorage.getItem('userToken');
    const userData = JSON.parse(localStorage.getItem('userData'));
    
    if (!token || !userData || userData.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    // Set admin profile info
    document.getElementById('adminName').textContent = `${userData.firstName} ${userData.lastName}`;
    if (userData.profilePhoto) {
        document.getElementById('adminProfilePhoto').src = userData.profilePhoto;
    }

    // Load dashboard data
    loadDashboardData();
    loadAppointments();
    initializeDepartmentChart();

    // Load doctors on page load
    loadDoctors();

    // Handle doctor form submission
    document.getElementById('saveDoctorBtn').addEventListener('click', saveDoctor);

    // Reset form and currentDoctorId when adding new doctor
    document.querySelector('[data-bs-target="#doctorModal"]').addEventListener('click', function() {
        currentDoctorId = null;
        document.getElementById('doctorModalTitle').textContent = 'Add New Doctor';
        document.getElementById('doctorForm').reset();
        document.getElementById('doctorId').value = '';
    });
});

// Initialize data in localStorage if not exists
if (!localStorage.getItem('doctors')) {
    localStorage.setItem('doctors', JSON.stringify([
        {
            id: 'DOC001',
            name: 'Dr. Rajesh Kumar',
            specialization: 'Cardiologist',
            contact: '+91 98765 43210',
            email: 'rajesh.k@hospital.com',
            licenseNumber: 'MCI123456',
            status: 'active',
            experience: '15 years',
            qualification: 'MBBS, MD (Cardiology)',
            consultationFee: '1000'
        },
        {
            id: 'DOC002',
            name: 'Dr. Priya Sharma',
            specialization: 'Neurologist',
            contact: '+91 98765 43211',
            email: 'priya.s@hospital.com',
            licenseNumber: 'MCI123457',
            status: 'active',
            experience: '10 years',
            qualification: 'MBBS, MD (Neurology)',
            consultationFee: '1200'
        }
    ]));
}

if (!localStorage.getItem('patients')) {
    localStorage.setItem('patients', JSON.stringify([
        { id: 1, name: 'Amit Patel', age: 45, contact: '+91 98765 43212', lastVisit: '2024-02-19' },
        { id: 2, name: 'Sneha Verma', age: 32, contact: '+91 98765 43213', lastVisit: '2024-02-18' }
    ]));
}

if (!localStorage.getItem('appointments')) {
    localStorage.setItem('appointments', JSON.stringify([
        { id: 1, patientName: 'Amit Patel', doctorName: 'Dr. Rajesh Kumar', date: '2024-02-20', time: '10:00', status: 'scheduled' },
        { id: 2, patientName: 'Sneha Verma', doctorName: 'Dr. Priya Sharma', date: '2024-02-20', time: '11:30', status: 'scheduled' }
    ]));
}

// Load Dashboard Data
function loadDashboardData() {
    const doctors = JSON.parse(localStorage.getItem('doctors') || '[]');
    const patients = JSON.parse(localStorage.getItem('patients') || '[]');
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');

    // Update statistics
    document.getElementById('totalDoctors').textContent = doctors.length;
    document.getElementById('totalPatients').textContent = patients.length;
    document.getElementById('totalAppointments').textContent = appointments.length;

    // Load doctors list
    const doctorsList = document.getElementById('doctorsList');
    doctorsList.innerHTML = '';
    doctors.forEach(doctor => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${doctor.id}</td>
            <td>${doctor.name}</td>
            <td>${doctor.specialization}</td>
            <td>${doctor.contact}</td>
            <td>${doctor.licenseNumber}</td>
            <td><span class="status-badge status-${doctor.status}">${doctor.status}</span></td>
            <td>
                <button class="btn btn-sm btn-info" onclick="viewDoctor('${doctor.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary" onclick="editDoctor('${doctor.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteDoctor('${doctor.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        doctorsList.appendChild(row);
    });

    // Load appointments list
    const appointmentsList = document.getElementById('appointmentsList');
    appointmentsList.innerHTML = '';
    appointments.forEach(appointment => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${appointment.patientName}</td>
            <td>${appointment.doctorName}</td>
            <td>${appointment.date} ${appointment.time}</td>
            <td><span class="badge ${getStatusBadgeClass(appointment.status)}">${appointment.status}</span></td>
            <td>
                <button class="btn btn-sm btn-info" onclick="viewAppointment(${appointment.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        `;
        appointmentsList.appendChild(row);
    });

    // Load patients list
    const patientsList = document.getElementById('patientsList');
    patientsList.innerHTML = '';
    patients.forEach(patient => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${patient.name}</td>
            <td>${patient.age}</td>
            <td>${patient.contact}</td>
            <td>${patient.lastVisit}</td>
            <td>
                <button class="btn btn-sm btn-info" onclick="viewPatient(${patient.id})">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary" onclick="editPatient(${patient.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deletePatient(${patient.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        patientsList.appendChild(row);
    });
}

// Load Recent Appointments
async function loadAppointments() {
    try {
        const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
        const appointmentsList = document.getElementById('appointmentsList');
        appointmentsList.innerHTML = '';

        appointments.forEach(appointment => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${appointment.patientName}</td>
                <td>${appointment.doctorName}</td>
                <td>${appointment.date} ${appointment.time}</td>
                <td><span class="badge ${getStatusBadgeClass(appointment.status)}">${appointment.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="viewAppointment(${appointment.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            `;
            appointmentsList.appendChild(row);
        });
    } catch (error) {
        console.error('Error loading appointments:', error);
        showNotification('Error loading appointments', 'error');
    }
}

// Initialize Department Distribution Chart
function initializeDepartmentChart() {
    const ctx = document.getElementById('departmentChart').getContext('2d');
    
    fetch('/api/admin/department-stats', {
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('userToken')}`
        }
    })
    .then(response => response.json())
    .then(data => {
        new Chart(ctx, {
            type: 'pie',
            data: {
                labels: data.map(d => d.department),
                datasets: [{
                    data: data.map(d => d.count),
                    backgroundColor: [
                        '#0d6efd',
                        '#198754',
                        '#dc3545',
                        '#ffc107',
                        '#6610f2',
                        '#0dcaf0'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    })
    .catch(error => {
        console.error('Error loading department stats:', error);
        showNotification('Error loading department statistics', 'error');
    });
}

// Utility Functions
function getStatusBadgeClass(status) {
    switch (status.toLowerCase()) {
        case 'active':
            return 'bg-success';
        case 'inactive':
            return 'bg-danger';
        case 'pending':
            return 'bg-warning';
        default:
            return 'bg-secondary';
    }
}

// Doctor Management Functions
let doctors = JSON.parse(localStorage.getItem('doctors')) || [];
let currentDoctorId = null;

// Generate unique doctor ID
function generateDoctorId() {
    const lastDoctor = doctors[doctors.length - 1];
    if (lastDoctor) {
        const lastId = parseInt(lastDoctor.id.replace('DOC', ''));
        return `DOC${String(lastId + 1).padStart(3, '0')}`;
    }
    return 'DOC001';
}

// Load Doctors List
function loadDoctors() {
    const doctorsTableBody = document.getElementById('doctorsTableBody');
    doctorsTableBody.innerHTML = '';

    doctors.forEach(doctor => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${doctor.id}</td>
            <td>${doctor.name}</td>
            <td>${doctor.specialization}</td>
            <td>${doctor.experience} years</td>
            <td>$${doctor.consultationFee}</td>
            <td><span class="badge ${getStatusBadgeClass(doctor.status)}">${doctor.status}</span></td>
            <td>
                <button class="btn btn-sm btn-info" onclick="viewDoctor('${doctor.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary" onclick="editDoctor('${doctor.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteDoctor('${doctor.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        doctorsTableBody.appendChild(row);
    });

    // Update dashboard statistics
    document.getElementById('totalDoctors').textContent = doctors.length;
}

// Save Doctor
function saveDoctor(event) {
    event.preventDefault();

    const doctorData = {
        id: document.getElementById('doctorId').value || generateDoctorId(),
        name: document.getElementById('doctorName').value,
        specialization: document.getElementById('doctorSpecialization').value,
        license: document.getElementById('doctorLicense').value,
        experience: document.getElementById('doctorExperience').value,
        consultationFee: document.getElementById('doctorFee').value,
        email: document.getElementById('doctorEmail').value,
        phone: document.getElementById('doctorPhone').value,
        qualifications: document.getElementById('doctorQualifications').value,
        availableDays: Array.from(document.querySelectorAll('input[name="availableDays"]:checked')).map(cb => cb.value),
        status: 'active',
        createdAt: new Date().toISOString()
    };

    if (currentDoctorId) {
        // Update existing doctor
        const index = doctors.findIndex(d => d.id === currentDoctorId);
        if (index !== -1) {
            doctors[index] = { ...doctors[index], ...doctorData };
            showNotification('Doctor updated successfully', 'success');
        }
    } else {
        // Add new doctor
        doctors.push(doctorData);
        showNotification('Doctor added successfully', 'success');
    }

    localStorage.setItem('doctors', JSON.stringify(doctors));
    loadDoctors();
    
    // Close modal and reset form
    const modal = bootstrap.Modal.getInstance(document.getElementById('doctorModal'));
    modal.hide();
    document.getElementById('doctorForm').reset();
    currentDoctorId = null;
}

// View Doctor
function viewDoctor(doctorId) {
    const doctor = doctors.find(d => d.id === doctorId);
    if (!doctor) return;

    document.getElementById('viewDoctorId').textContent = doctor.id;
    document.getElementById('viewDoctorName').textContent = doctor.name;
    document.getElementById('viewDoctorSpecialization').textContent = doctor.specialization;
    document.getElementById('viewDoctorLicense').textContent = doctor.license;
    document.getElementById('viewDoctorExperience').textContent = `${doctor.experience} years`;
    document.getElementById('viewDoctorFee').textContent = `$${doctor.consultationFee}`;

    const detailsHtml = `
        <div class="text-center mb-4">
            <img src="../assets/images/doctor-avatar.png" class="rounded-circle" width="100">
            <h4 class="mt-2">${doctor.name}</h4>
            <p class="text-muted">${doctor.specialization}</p>
        </div>
        <div class="row">
            <div class="col-md-6">
                <p><strong>ID:</strong> ${doctor.id}</p>
                <p><strong>License No:</strong> ${doctor.license}</p>
                <p><strong>Experience:</strong> ${doctor.experience}</p>
                <p><strong>Qualification:</strong> ${doctor.qualifications}</p>
            </div>
            <div class="col-md-6">
                <p><strong>Contact:</strong> ${doctor.contact}</p>
                <p><strong>Email:</strong> ${doctor.email}</p>
                <p><strong>Status:</strong> ${doctor.status}</p>
                <p><strong>Consultation Fee:</strong> ₹${doctor.consultationFee}</p>
            </div>
        </div>
    `;
    document.getElementById('doctorDetails').innerHTML = detailsHtml;
    new bootstrap.Modal(document.getElementById('viewDoctorModal')).show();
}

// Delete Doctor
function deleteDoctor(doctorId) {
    if (confirm('Are you sure you want to delete this doctor?')) {
        const updatedDoctors = doctors.filter(d => d.id !== doctorId);
        localStorage.setItem('doctors', JSON.stringify(updatedDoctors));
        loadDashboardData();
        showNotification('Doctor deleted successfully');
    }
}

// Logout Function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = '../index.html';
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
    document.getElementById('logoutBtn').addEventListener('click', logout);
});