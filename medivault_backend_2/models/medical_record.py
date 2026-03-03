"""Medical Record data model"""
from datetime import datetime
from models import db
import json

class MedicalRecord(db.Model):
    __tablename__ = 'medical_records'

    id = db.Column(db.String(10), primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    record_type = db.Column(db.String(100), nullable=False)
    date = db.Column(db.Date, nullable=False)
    doctor_name = db.Column(db.String(100), nullable=False)
    doctor_id = db.Column(db.String(10))
    hospital = db.Column(db.String(200))
    summary = db.Column(db.Text)
    description = db.Column(db.Text)
    file_size = db.Column(db.String(50))
    files = db.Column(db.Text)  # JSON string of file names
    patient_id = db.Column(db.String(10), db.ForeignKey('patients.id'), nullable=False)
    created_by = db.Column(db.String(10), nullable=False)
    created_by_type = db.Column(db.String(20), nullable=False)  # 'patient' or 'doctor'
    created_by_name = db.Column(db.String(100), nullable=False)
    upload_date = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    status = db.Column(db.String(50), default='Completed')

    def to_dict(self):
        try:
            files_list = json.loads(self.files) if self.files else []
        except (json.JSONDecodeError, TypeError):
            files_list = []

        return {
            'id': self.id,
            'title': self.title,
            'type': self.record_type,
            'date': self.date.isoformat(),
            'doctor': self.doctor_name,
            'doctorId': self.doctor_id,
            'hospital': self.hospital,
            'summary': self.summary,
            'description': self.description,
            'fileSize': self.file_size,
            'files': files_list,
            'uploadDate': self.upload_date.isoformat() if self.upload_date else None,
            'status': self.status,
            'createdBy': self.created_by,
            'createdByType': self.created_by_type,
            'createdByName': self.created_by_name
        }

    def __repr__(self):
        return f'<MedicalRecord {self.title} (Patient: {self.patient_id})>'
