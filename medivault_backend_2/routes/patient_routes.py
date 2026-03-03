"""Patient routes"""
from flask import Blueprint, request, jsonify, session
from models import db
from models.patient import Patient
from models.medical_record import MedicalRecord
from models.access_request import AccessRequest
from models.blockchain_transaction import BlockchainTransaction
from models.doctor import Doctor
from datetime import datetime
import json

patient_bp = Blueprint('patient', __name__)

@patient_bp.route('/<patient_id>', methods=['GET'])
def get_patient(patient_id):
    """Get patient information"""
    try:
        patient = Patient.query.get_or_404(patient_id)
        return jsonify(patient.to_dict())
    except Exception as e:
        return jsonify({"error": f"Failed to get patient: {str(e)}"}), 500

@patient_bp.route('/<patient_id>/records', methods=['GET'])
def get_patient_records(patient_id):
    """Get all records for a patient"""
    try:
        patient = Patient.query.get_or_404(patient_id)
        records = [record.to_dict() for record in patient.medical_records]
        return jsonify(records)
    except Exception as e:
        return jsonify({"error": f"Failed to get records: {str(e)}"}), 500

@patient_bp.route('/<patient_id>/records', methods=['POST'])
def create_patient_record(patient_id):
    """Create a new medical record for patient"""
    try:
        patient = Patient.query.get_or_404(patient_id)
        data = request.get_json()

        if not data:
            return jsonify({"error": "No data provided"}), 400

        # Validate required fields
        required_fields = ['title', 'type', 'doctorId', 'date']
        for field in required_fields:
            if not data.get(field):
                return jsonify({"error": f"Missing required field: {field}"}), 400

        # Generate new record ID
        existing_count = MedicalRecord.query.count()
        record_id = f"REC{str(existing_count + 1).zfill(3)}"

        # Get doctor information
        doctor = Doctor.query.get(data.get('doctorId'))
        if not doctor:
            return jsonify({"error": "Doctor not found"}), 404

        # Create record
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
            patient_id=patient_id,
            created_by=patient_id,
            created_by_type='patient',
            created_by_name=patient.name
        )

        db.session.add(record)

        # Create blockchain transaction
        tx_count = BlockchainTransaction.query.count()
        tx_id = f"TX{str(tx_count + 1).zfill(3)}"

        transaction = BlockchainTransaction(
            id=tx_id,
            transaction_type='PATIENT_RECORD_CREATION',
            patient_id=patient_id,
            record_id=record_id,
            description=f"Patient {patient.name} created medical record with {doctor.name}"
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

@patient_bp.route('/<patient_id>/access-requests', methods=['GET'])
def get_access_requests(patient_id):
    """Get all access requests for a patient"""
    try:
        requests = AccessRequest.query.filter_by(patient_id=patient_id).all()
        result = []

        for req in requests:
            req_dict = req.to_dict()
            # Add doctor information
            doctor = Doctor.query.get(req.doctor_id)
            if doctor:
                req_dict['doctor'] = doctor.to_dict()
            result.append(req_dict)

        return jsonify(result)
    except Exception as e:
        return jsonify({"error": f"Failed to get access requests: {str(e)}"}), 500

@patient_bp.route('/access-requests/<request_id>/respond', methods=['PUT'])
def respond_to_access_request(request_id):
    """Respond to an access request (approve/deny)"""
    try:
        access_request = AccessRequest.query.get_or_404(request_id)
        data = request.get_json()

        if not data or 'decision' not in data:
            return jsonify({"error": "Decision is required"}), 400

        decision = data.get('decision')  # 'approved' or 'denied'

        if decision not in ['approved', 'denied']:
            return jsonify({"error": "Invalid decision. Must be 'approved' or 'denied'"}), 400

        access_request.status = decision
        access_request.response_date = datetime.utcnow().date()

        if decision == 'approved':
            access_request.approved_date = datetime.utcnow().date()

        # Create blockchain transaction
        tx_count = BlockchainTransaction.query.count()
        tx_id = f"TX{str(tx_count + 1).zfill(3)}"

        transaction = BlockchainTransaction(
            id=tx_id,
            transaction_type=f'CONSENT_{decision.upper()}',
            patient_id=access_request.patient_id,
            doctor_id=access_request.doctor_id,
            request_id=request_id,
            description=f"Patient {decision} access request from doctor"
        )

        db.session.add(transaction)
        db.session.commit()

        return jsonify({
            "success": True,
            "request": access_request.to_dict(),
            "message": f"Access request {decision} successfully"
        })

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to respond to request: {str(e)}"}), 500
