"""Patient data model"""
from datetime import datetime
from models import db
import json

class Patient(db.Model):
    __tablename__ = 'patients'

    id = db.Column(db.String(10), primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    date_of_birth = db.Column(db.Date, nullable=False)
    phone = db.Column(db.String(20))
    address = db.Column(db.Text)
    emergency_contact = db.Column(db.String(200))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    medical_records = db.relationship('MedicalRecord', backref='patient', lazy=True, cascade='all, delete-orphan')
    access_requests = db.relationship('AccessRequest', backref='patient', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'dateOfBirth': self.date_of_birth.isoformat(),
            'phone': self.phone,
            'address': self.address,
            'emergencyContact': self.emergency_contact,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'records': [record.to_dict() for record in self.medical_records]
        }

    def __repr__(self):
        return f'<Patient {self.name} ({self.id})>'
