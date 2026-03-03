#!/usr/bin/env python3
"""
CareDock Healthcare Records System
Complete Flask Application with Frontend Templates
"""

from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime, timedelta
import uuid
import hashlib
import json
import os
from config import Config
from models import db


# Initialize Flask extensions


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    CORS(app, supports_credentials=True)

    # Import models
    from models.patient import Patient
    from models.doctor import Doctor
    from models.medical_record import MedicalRecord
    from models.access_request import AccessRequest
    from models.blockchain_transaction import BlockchainTransaction

    # Register API blueprints
    from routes.patient_routes import patient_bp
    from routes.doctor_routes import doctor_bp
    from routes.record_routes import record_bp
    from routes.blockchain_routes import blockchain_bp
    from routes.auth_routes import auth_bp

    app.register_blueprint(patient_bp, url_prefix='/api/patients')
    app.register_blueprint(doctor_bp, url_prefix='/api/doctors')
    app.register_blueprint(record_bp, url_prefix='/api/records')
    app.register_blueprint(blockchain_bp, url_prefix='/api/blockchain')
    app.register_blueprint(auth_bp, url_prefix='/api/auth')

    # ==== FRONTEND ROUTES ====

    @app.route('/')
    def index():
        """Main landing page"""
        return render_template('index.html')

    @app.route('/patient/login')
    def patient_login():
        """Patient login page"""
        return render_template('patient_login.html')

    @app.route('/doctor/login')
    def doctor_login():
        """Doctor login page"""
        return render_template('doctor_login.html')

    @app.route('/patient/dashboard')
    def patient_dashboard():
        """Patient dashboard"""
        if 'user_id' not in session or session.get('user_type') != 'patient':
            return redirect(url_for('patient_login'))
        return render_template('patient_dashboard.html')

    @app.route('/doctor/dashboard')
    def doctor_dashboard():
        """Doctor dashboard"""
        if 'user_id' not in session or session.get('user_type') != 'doctor':
            return redirect(url_for('doctor_login'))
        return render_template('doctor_dashboard.html')

    @app.route('/demo')
    def demo_page():
        """Interactive demo page"""
        return render_template('demo.html')

    @app.route('/blockchain')
    def blockchain_page():
        """Blockchain explorer page"""
        return render_template('blockchain.html')

    @app.route('/patient/records')
    def patient_records():
        """Patient records management page"""
        if 'user_id' not in session or session.get('user_type') != 'patient':
            return redirect(url_for('patient_login'))
        return render_template('patient_records.html')

    @app.route('/doctor/patients/<patient_id>')
    def doctor_patient_view(patient_id):
        """Doctor view of specific patient records"""
        if 'user_id' not in session or session.get('user_type') != 'doctor':
            return redirect(url_for('doctor_login'))
        return render_template('doctor_patient_view.html', patient_id=patient_id)

    @app.route('/logout')
    def logout():
        """Logout and clear session"""
        session.clear()
        return redirect(url_for('index'))

    # ==== API ROUTES ====

    @app.route('/api/health')
    def health_check():
        """Health check endpoint"""
        return jsonify({
            "status": "healthy", 
            "timestamp": datetime.utcnow().isoformat(),
            "version": "2.0.0"
        })

    # Initialize database with sample data
    @app.before_request
    def create_tables():
        db.create_all()
        init_sample_data()

    def init_sample_data():
        """Initialize database with sample data if empty"""
        if Patient.query.first() is not None:
            return

        print("Initializing sample data...")

        # Create sample patients
        patient1 = Patient(
            id='PAT001',
            name='Sarah Johnson',
            email='sarah.johnson@email.com',
            date_of_birth=datetime.strptime('1985-03-15', '%Y-%m-%d').date(),
            phone='+1 (555) 123-4567',
            address='123 Main St, Seattle, WA 98101',
            emergency_contact='John Johnson (Spouse) - +1 (555) 987-6543'
        )

        patient2 = Patient(
            id='PAT002',
            name='John Davis',
            email='john.davis@email.com',
            date_of_birth=datetime.strptime('1978-11-22', '%Y-%m-%d').date(),
            phone='+1 (555) 456-7890',
            address='456 Oak Ave, Portland, OR 97201',
            emergency_contact='Mary Davis (Wife) - +1 (555) 234-5678'
        )

        patient3 = Patient(
            id='PAT003',
            name='Emily Martinez',
            email='emily.martinez@email.com',
            date_of_birth=datetime.strptime('1990-07-10', '%Y-%m-%d').date(),
            phone='+1 (555) 789-1234',
            address='789 Pine St, Austin, TX 78701',
            emergency_contact='Carlos Martinez (Brother) - +1 (555) 321-9876'
        )

        patient4 = Patient(
            id='PAT004',
            name='Michael Brown',
            email='michael.brown@email.com',
            date_of_birth=datetime.strptime('1965-01-30', '%Y-%m-%d').date(),
            phone='+1 (555) 234-5678',
            address='321 Maple Rd, Boston, MA 02110',
            emergency_contact='Laura Brown (Spouse) - +1 (555) 876-5432'
        )

        patient5 = Patient(
            id='PAT005',
            name='Olivia Wilson',
            email='olivia.wilson@email.com',
            date_of_birth=datetime.strptime('1988-05-05', '%Y-%m-%d').date(),
            phone='+1 (555) 345-6789',
            address='654 Cedar Ln, Denver, CO 80203',
            emergency_contact='Ethan Wilson (Father) - +1 (555) 543-2109'
        )

        patient6 = Patient(
            id='PAT006',
            name='David Lee',
            email='david.lee@email.com',
            date_of_birth=datetime.strptime('1972-09-12', '%Y-%m-%d').date(),
            phone='+1 (555) 567-8901',
            address='987 Birch Blvd, San Francisco, CA 94111',
            emergency_contact='Grace Lee (Sister) - +1 (555) 678-1234'
        )

        patient7 = Patient(
            id='PAT007',
            name='Sophia Garcia',
            email='sophia.garcia@email.com',
            date_of_birth=datetime.strptime('1995-03-25', '%Y-%m-%d').date(),
            phone='+1 (555) 678-9012',
            address='852 Spruce St, Miami, FL 33101',
            emergency_contact='Maria Garcia (Mother) - +1 (555) 123-4567'
        )

        patient8 = Patient(
            id='PAT008',
            name='James Anderson',
            email='james.anderson@email.com',
            date_of_birth=datetime.strptime('1983-10-07', '%Y-%m-%d').date(),
            phone='+1 (555) 789-0123',
            address='147 Elm Dr, Chicago, IL 60605',
            emergency_contact='Nancy Anderson (Spouse) - +1 (555) 234-5678'
        )

        patient9 = Patient(
            id='PAT009',
            name='Isabella Thomas',
            email='isabella.thomas@email.com',
            date_of_birth=datetime.strptime('1976-12-18', '%Y-%m-%d').date(),
            phone='+1 (555) 890-1234',
            address='369 Willow Ave, Atlanta, GA 30303',
            emergency_contact='David Thomas (Brother) - +1 (555) 345-6789'
        )

        patient10 = Patient(
            id='PAT010',
            name='William Scott',
            email='william.scott@email.com',
            date_of_birth=datetime.strptime('1992-06-20', '%Y-%m-%d').date(),
            phone='+1 (555) 901-2345',
            address='951 Chestnut St, Seattle, WA 98101',
            emergency_contact='Emma Scott (Mother) - +1 (555) 456-7890'
        )

        patient11 = Patient(
            id='PAT011',
            name='Mia Rodriguez',
            email='mia.rodriguez@email.com',
            date_of_birth=datetime.strptime('1980-08-15', '%Y-%m-%d').date(),
            phone='+1 (555) 123-8901',
            address='753 Aspen Way, New York, NY 10001',
            emergency_contact='Juan Rodriguez (Husband) - +1 (555) 678-2345'
        )

        patient12 = Patient(
            id='PAT012',
            name='Alexander Hernandez',
            email='alex.hernandez@email.com',
            date_of_birth=datetime.strptime('1975-04-22', '%Y-%m-%d').date(),
            phone='+1 (555) 234-9012',
            address='258 Poplar Ct, Dallas, TX 75201',
            emergency_contact='Isabel Hernandez (Wife) - +1 (555) 789-3456'
        )

        patient13 = Patient(
            id='PAT013',
            name='Charlotte Walker',
            email='charlotte.walker@email.com',
            date_of_birth=datetime.strptime('1998-11-02', '%Y-%m-%d').date(),
            phone='+1 (555) 345-0123',
            address='147 Fir Ln, Phoenix, AZ 85001',
            emergency_contact='Amelia Walker (Mother) - +1 (555) 890-4567'
        )

        patient14 = Patient(
            id='PAT014',
            name='Benjamin Harris',
            email='benjamin.harris@email.com',
            date_of_birth=datetime.strptime('1969-02-17', '%Y-%m-%d').date(),
            phone='+1 (555) 456-1234',
            address='963 Dogwood Dr, Philadelphia, PA 19103',
            emergency_contact='Deborah Harris (Wife) - +1 (555) 901-5678'
        )

        patient15 = Patient(
            id='PAT015',
            name='Evelyn Clark',
            email='evelyn.clark@email.com',
            date_of_birth=datetime.strptime('1993-12-05', '%Y-%m-%d').date(),
            phone='+1 (555) 567-3456',
            address='369 Magnolia St, Charlotte, NC 28202',
            emergency_contact='James Clark (Spouse) - +1 (555) 654-7890'
        )
        
        # Create sample doctors
        doctor1 = Doctor(
            id='DOC001',
            name='Dr. Michael Chen',
            specialty='Internal Medicine',
            hospital='City General Hospital',
            credentials='MD, Board Certified Internal Medicine',
            email='m.chen@citygeneral.com'
        )

        doctor2 = Doctor(
            id='DOC002',
            name='Dr. Emily Rodriguez',
            specialty='Laboratory Medicine',
            hospital='HealthLabs Inc',
            credentials='MD, PhD in Clinical Pathology',
            email='e.rodriguez@healthlabs.com'
        )

        doctor3 = Doctor(
            id='DOC003',
            name='Dr. Amanda Foster',
            specialty='Cardiology',
            hospital='Heart Center Medical',
            credentials='MD, Fellowship in Interventional Cardiology',
            email='a.foster@heartcenter.com'
        )

        doctor4 = Doctor(
            id='DOC004',
            name='Dr. Priya Singh',
            specialty='Endocrinology',
            hospital="St. Mary's Medical Center",
            credentials='MD, Fellowship in Endocrinology and Metabolism',
            email='p.singh@stmarysmed.org'
        )

        doctor5 = Doctor(
            id='DOC005',
            name='Dr. David O\'Brien',
            specialty='Orthopedic Surgery',
            hospital='Westside Orthopedic Clinic',
            credentials='MD, Board Certified Orthopedic Surgery',
            email='d.obrien@westsideortho.com'
        )

        doctor6 = Doctor(
            id='DOC006',
            name='Dr. Isabella Russo',
            specialty='Pulmonology',
            hospital='Lakeside Pulmonary Institute',
            credentials='MD, Fellowship in Pulmonary and Critical Care Medicine',
            email='i.russo@lakesidepulm.org'
        )

        doctor7 = Doctor(
            id='DOC007',
            name='Dr. Ethan Kim',
            specialty='Neurology',
            hospital='Metro Neurological Associates',
            credentials='MD, Board Certified Neurology',
            email='e.kim@metroneuro.com'
        )

        doctor8 = Doctor(
            id='DOC008',
            name='Dr. Laura Martin',
            specialty='Dermatology',
            hospital='Central City Dermatology Clinic',
            credentials='MD, Board Certified Dermatology',
            email='l.martin@centralderm.com'
        )

        # Add to database
        db.session.add_all([patient1, patient2, patient3, patient4, patient5, patient6, patient7, patient8, patient9, patient10, patient11, patient12, patient13, patient14, patient15, doctor1, doctor2, doctor3, doctor4, doctor5, doctor6, doctor7, doctor8])
        db.session.commit()

        # Create sample medical records
        record1 = MedicalRecord(
            id='REC001',
            title='Annual Physical Exam 2024',
            record_type='Physical Exam',
            date=datetime.strptime('2024-08-15', '%Y-%m-%d').date(),
            doctor_name='Dr. Michael Chen',
            doctor_id='DOC001',
            hospital='City General Hospital',
            summary='Routine annual physical examination. All vitals normal.',
            description='Complete physical examination including vital signs, cardiovascular assessment, respiratory examination, and general health screening.',
            file_size='2.3 MB',
            files='["physical_exam_report.pdf", "vitals_chart.jpg"]',
            patient_id='PAT001',
            created_by='DOC001',
            created_by_type='doctor',
            created_by_name='Dr. Michael Chen'
        )

        record2 = MedicalRecord(
            id='REC002',
            title='Blood Test Results - Comprehensive Panel',
            record_type='Lab Results',
            date=datetime.strptime('2024-09-10', '%Y-%m-%d').date(),
            doctor_name='Dr. Emily Rodriguez',
            doctor_id='DOC002',
            hospital='HealthLabs Inc',
            summary='Complete blood panel showing normal ranges for all markers.',
            description='Comprehensive blood chemistry panel including CBC, metabolic panel, lipid profile, and thyroid function tests.',
            file_size='1.1 MB',
            files='["blood_test_results.pdf", "lab_summary.pdf"]',
            patient_id='PAT001',
            created_by='PAT001',
            created_by_type='patient',
            created_by_name='Sarah Johnson'
        )

        record3 = MedicalRecord(
            id='REC003',
            title='Cardiology Consultation',
            record_type='Specialist Visit',
            date=datetime.strptime('2024-09-05', '%Y-%m-%d').date(),
            doctor_name='Dr. Amanda Foster',
            doctor_id='DOC003',
            hospital='Heart Center Medical',
            summary='Cardiac evaluation following chest pain episodes. EKG normal.',
            description='Comprehensive cardiac evaluation including ECG, echocardiogram, and stress test.',
            file_size='3.7 MB',
            files='["ecg_report.pdf", "echo_results.pdf", "stress_test.pdf"]',
            patient_id='PAT002',
            created_by='DOC003',
            created_by_type='doctor',
            created_by_name='Dr. Amanda Foster'
        )

        # Add sample access requests
        access_request1 = AccessRequest(
            id='REQ001',
            patient_id='PAT001',
            doctor_id='DOC001',
            purpose='Annual wellness review and preventive care assessment',
            urgency='Routine',
            status='approved',
            request_date=datetime.strptime('2024-09-15', '%Y-%m-%d').date(),
            approved_date=datetime.strptime('2024-09-16', '%Y-%m-%d').date(),
            expiry_date=(datetime.utcnow() + timedelta(days=365)).date()
        )

        access_request2 = AccessRequest(
            id='REQ002',
            patient_id='PAT002',
            doctor_id='DOC001',
            purpose='Follow-up consultation for cardiac evaluation',
            urgency='Routine',
            status='approved',
            request_date=datetime.strptime('2024-09-10', '%Y-%m-%d').date(),
            approved_date=datetime.strptime('2024-09-12', '%Y-%m-%d').date(),
            expiry_date=(datetime.utcnow() + timedelta(days=365)).date()
        )

        access_request3 = AccessRequest(
            id='REQ003',
            patient_id='PAT001',
            doctor_id='DOC003',
            purpose='Pre-surgical evaluation for cardiac procedure',
            urgency='High',
            status='pending',
            request_date=datetime.utcnow().date(),
            expiry_date=(datetime.utcnow() + timedelta(days=365)).date()
        )

        db.session.add_all([record1, record2, record3, access_request1, access_request2, access_request3])
        db.session.commit()

        print("Sample data initialized successfully!")

    return app

if __name__ == '__main__':
    app = create_app()
    print("=" * 50)
    print("🏥 CareDock Flask Application Starting...")
    print("=" * 50)
    print("📍 Main Application: http://localhost:5001")
    print("🔗 Patient Access: http://localhost:5001/patient/login")
    print("🔗 Doctor Access: http://localhost:5001/doctor/login")
    print("🔗 Demo: http://localhost:5001/demo")
    print("🔗 Blockchain: http://localhost:5001/blockchain")
    print("📡 API Base: http://localhost:5001/api")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5001)
