"""Blockchain Transaction data model"""
from datetime import datetime
from models import db
import hashlib
import uuid

class BlockchainTransaction(db.Model):
    __tablename__ = 'blockchain_transactions'

    id = db.Column(db.String(10), primary_key=True)
    hash = db.Column(db.String(64), unique=True, nullable=False)
    transaction_type = db.Column(db.String(50), nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    patient_id = db.Column(db.String(10))
    doctor_id = db.Column(db.String(10))
    record_id = db.Column(db.String(10))
    request_id = db.Column(db.String(10))
    description = db.Column(db.Text)

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        if not self.hash:
            self.hash = self.generate_hash()

    def generate_hash(self):
        """Generate a unique hash for the transaction"""
        data = f"{self.id or uuid.uuid4()}-{self.transaction_type}-{datetime.utcnow().isoformat()}-{uuid.uuid4()}"
        return hashlib.sha256(data.encode()).hexdigest()[:40]

    def to_dict(self):
        return {
            'id': self.id,
            'hash': f"0x{self.hash}",
            'type': self.transaction_type,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'patientId': self.patient_id,
            'doctorId': self.doctor_id,
            'recordId': self.record_id,
            'requestId': self.request_id,
            'description': self.description
        }

    def __repr__(self):
        return f'<BlockchainTransaction {self.transaction_type} ({self.id})>'
