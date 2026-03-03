"""Access Request data model"""
from datetime import datetime
from models import db

class AccessRequest(db.Model):
    __tablename__ = 'access_requests'

    id = db.Column(db.String(10), primary_key=True)
    patient_id = db.Column(db.String(10), db.ForeignKey('patients.id'), nullable=False)
    doctor_id = db.Column(db.String(10), db.ForeignKey('doctors.id'), nullable=False)
    purpose = db.Column(db.Text, nullable=False)
    urgency = db.Column(db.String(50), nullable=False, default='Routine')
    status = db.Column(db.String(20), default='pending')  # pending, approved, denied
    request_date = db.Column(db.Date, nullable=False)
    response_date = db.Column(db.Date)
    approved_date = db.Column(db.Date)
    expiry_date = db.Column(db.Date, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'patientId': self.patient_id,
            'doctorId': self.doctor_id,
            'purpose': self.purpose,
            'urgency': self.urgency,
            'status': self.status,
            'requestDate': self.request_date.isoformat(),
            'responseDate': self.response_date.isoformat() if self.response_date else None,
            'approvedDate': self.approved_date.isoformat() if self.approved_date else None,
            'expiryDate': self.expiry_date.isoformat(),
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }

    def __repr__(self):
        return f'<AccessRequest {self.id} (Status: {self.status})>'
