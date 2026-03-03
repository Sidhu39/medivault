"""Doctor data model"""
from datetime import datetime
from models import db

class Doctor(db.Model):
    __tablename__ = 'doctors'

    id = db.Column(db.String(10), primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    specialty = db.Column(db.String(100), nullable=False)
    hospital = db.Column(db.String(200), nullable=False)
    credentials = db.Column(db.String(200))
    email = db.Column(db.String(120), unique=True, nullable=False)
    phone = db.Column(db.String(20))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    access_requests = db.relationship('AccessRequest', backref='doctor', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'specialty': self.specialty,
            'hospital': self.hospital,
            'credentials': self.credentials,
            'email': self.email,
            'phone': self.phone,
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }

    def __repr__(self):
        return f'<Doctor {self.name} ({self.specialty})>'
