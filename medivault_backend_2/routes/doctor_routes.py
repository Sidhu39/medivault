"""Doctor routes - complete implementation"""
from flask import Blueprint, request, jsonify
from models import db
from models.doctor import Doctor
from models.patient import Patient
from models.medical_record import MedicalRecord
from models.access_request import AccessRequest
from models.blockchain_transaction import BlockchainTransaction
from datetime import datetime, timedelta
import json

doctor_bp = Blueprint('doctor', __name__)

@doctor_bp.route('/<doctor_id>', methods=['GET'])
def get_doctor(doctor_id):
    """Get doctor information"""
    try:
        doctor = Doctor.query.get_or_404(doctor_id)
        return jsonify(doctor.to_dict())
    except Exception as e:
        return jsonify({"error": f"Failed to get doctor: {str(e)}"}), 500

@doctor_bp.route('/', methods=['GET'])
def get_all_doctors():
    """Get all doctors"""
    try:
        doctors = Doctor.query.all()
        return jsonify([doctor.to_dict() for doctor in doctors])
    except Exception as e:
        return jsonify({"error": f"Failed to get doctors: {str(e)}"}), 500

@doctor_bp.route('/<doctor_id>/patients/search', methods=['GET'])
def search_patients(doctor_id):
    """Search for patients"""
    try:
        query = request.args.get('q', '').strip()

        if query:
            patients = Patient.query.filter(
                (Patient.name.contains(query)) | (Patient.id.contains(query))
            ).all()
        else:
            patients = Patient.query.all()

        result = []
        for patient in patients:
            patient_dict = patient.to_dict()

            # Check access status
            access_request = AccessRequest.query.filter_by(
                doctor_id=doctor_id,
                patient_id=patient.id
            ).order_by(AccessRequest.created_at.desc()).first()

            if access_request:
                patient_dict['access_status'] = access_request.status
                patient_dict['access_request_id'] = access_request.id
            else:
                patient_dict['access_status'] = 'none'

            result.append(patient_dict)

        return jsonify(result)
    except Exception as e:
        return jsonify({"error": f"Failed to search patients: {str(e)}"}), 500

@doctor_bp.route('/access-requests', methods=['POST'])
def create_access_request():
    """Create a new access request"""
    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "No data provided"}), 400

        # Check if request already exists
        existing_request = AccessRequest.query.filter_by(
            patient_id=data.get('patientId'),
            doctor_id=data.get('doctorId'),
            status='pending'
        ).first()

        if existing_request:
            return jsonify({"error": "Pending access request already exists"}), 409

        # Generate new request ID
        req_count = AccessRequest.query.count()
        request_id = f"REQ{str(req_count + 1).zfill(3)}"

        access_request = AccessRequest(
            id=request_id,
            patient_id=data.get('patientId'),
            doctor_id=data.get('doctorId'),
            purpose=data.get('purpose', 'Medical consultation and treatment planning'),
            urgency=data.get('urgency', 'Routine'),
            request_date=datetime.utcnow().date(),
            expiry_date=(datetime.utcnow() + timedelta(days=365)).date()
        )

        db.session.add(access_request)

        # Create blockchain transaction
        tx_count = BlockchainTransaction.query.count()
        tx_id = f"TX{str(tx_count + 1).zfill(3)}"

        transaction = BlockchainTransaction(
            id=tx_id,
            transaction_type='ACCESS_REQUEST',
            patient_id=data.get('patientId'),
            doctor_id=data.get('doctorId'),
            request_id=request_id,
            description=f"Access request submitted by doctor"
        )

        db.session.add(transaction)
        db.session.commit()

        return jsonify({
            "success": True,
            "request": access_request.to_dict(),
            "message": "Access request created successfully"
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to create access request: {str(e)}"}), 500

@doctor_bp.route('/<doctor_id>/approved-access', methods=['GET'])
def get_approved_access(doctor_id):
    """Get all approved access requests for a doctor"""
    try:
        approved_requests = AccessRequest.query.filter_by(
            doctor_id=doctor_id,
            status='approved'
        ).all()

        result = []
        for req in approved_requests:
            req_dict = req.to_dict()
            patient = Patient.query.get(req.patient_id)
            if patient:
                req_dict['patient'] = patient.to_dict()
            result.append(req_dict)

        return jsonify(result)
    except Exception as e:
        return jsonify({"error": f"Failed to get approved access: {str(e)}"}), 500

@doctor_bp.route('/<doctor_id>/patients/<patient_id>/records', methods=['GET'])
def get_patient_records_for_doctor(doctor_id, patient_id):
    """Get patient records for doctor (requires approved access)"""
    try:
        # Verify doctor has approved access
        access_request = AccessRequest.query.filter_by(
            doctor_id=doctor_id,
            patient_id=patient_id,
            status='approved'
        ).first()

        if not access_request:
            return jsonify({"error": "Access not approved or expired"}), 403

        patient = Patient.query.get_or_404(patient_id)
        records = [record.to_dict() for record in patient.medical_records]

        # Log access transaction
        tx_count = BlockchainTransaction.query.count()
        tx_id = f"TX{str(tx_count + 1).zfill(3)}"

        transaction = BlockchainTransaction(
            id=tx_id,
            transaction_type='RECORD_ACCESS',
            patient_id=patient_id,
            doctor_id=doctor_id,
            description=f"Doctor accessed patient medical records"
        )

        db.session.add(transaction)
        db.session.commit()

        return jsonify({
            'patient': patient.to_dict(),
            'records': records,
            'access_info': access_request.to_dict()
        })

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to get patient records: {str(e)}"}), 500

@doctor_bp.route('/records', methods=['POST'])
def create_doctor_record():
    """Create a new medical record as doctor"""
    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "No data provided"}), 400

        # Verify doctor has access to patient
        access_request = AccessRequest.query.filter_by(
            doctor_id=data.get('doctorId'),
            patient_id=data.get('patientId'),
            status='approved'
        ).first()

        if not access_request:
            return jsonify({"error": "Access not approved for this patient"}), 403

        # Generate new record ID
        rec_count = MedicalRecord.query.count()
        record_id = f"REC{str(rec_count + 1).zfill(3)}"

        # Get patient and doctor information
        patient = Patient.query.get_or_404(data.get('patientId'))
        doctor = Doctor.query.get_or_404(data.get('doctorId'))

        record = MedicalRecord(
            id=record_id,
            title=data.get('title'),
            record_type=data.get('type'),
            date=datetime.strptime(data.get('date'), '%Y-%m-%d').date(),
            doctor_name=doctor.name,
            doctor_id=doctor.id,
            hospital=doctor.hospital,
            summary=data.get('description', '')[:100] + '...' if len(data.get('description', '')) > 100 else data.get('description', ''),
            description=data.get('description', ''),
            file_size=data.get('fileSize', '0 MB'),
            files=json.dumps(data.get('files', [])),
            patient_id=data.get('patientId'),
            created_by=doctor.id,
            created_by_type='doctor',
            created_by_name=doctor.name
        )

        db.session.add(record)

        # Create blockchain transaction
        tx_count = BlockchainTransaction.query.count()
        tx_id = f"TX{str(tx_count + 1).zfill(3)}"

        transaction = BlockchainTransaction(
            id=tx_id,
            transaction_type='DOCTOR_RECORD_CREATION',
            patient_id=data.get('patientId'),
            doctor_id=data.get('doctorId'),
            record_id=record_id,
            description=f"Medical record created by {doctor.name} for patient {patient.name}"
        )

        db.session.add(transaction)
        db.session.commit()

        return jsonify({
            "success": True,
            "record": record.to_dict(),
            "message": "Medical record created successfully"
        }), 201

    except ValueError as e:
        return jsonify({"error": f"Invalid date format: {str(e)}"}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to create record: {str(e)}"}), 500
