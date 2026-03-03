"""Medical record routes"""
from flask import Blueprint, request, jsonify
from models import db
from models.medical_record import MedicalRecord

record_bp = Blueprint('record', __name__)

@record_bp.route('/<record_id>', methods=['GET'])
def get_record(record_id):
    """Get a specific medical record"""
    try:
        record = MedicalRecord.query.get_or_404(record_id)
        return jsonify(record.to_dict())
    except Exception as e:
        return jsonify({"error": f"Failed to get record: {str(e)}"}), 500

@record_bp.route('/', methods=['GET'])
def get_all_records():
    """Get all medical records (admin use)"""
    try:
        records = MedicalRecord.query.all()
        return jsonify([record.to_dict() for record in records])
    except Exception as e:
        return jsonify({"error": f"Failed to get records: {str(e)}"}), 500
