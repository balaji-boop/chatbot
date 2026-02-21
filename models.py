from database import db
from datetime import datetime

class User(db.Model):
    """User model for authentication"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password = db.Column(db.String(255), nullable=False)
    passcode = db.Column(db.String(255), nullable=True)
    report_password = db.Column(db.String(255), nullable=True)  # Password for accessing medical reports
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    patients = db.relationship('Patient', backref='user', lazy=True, cascade='all, delete-orphan')
    health_records = db.relationship('HealthRecord', backref='user', lazy=True, cascade='all, delete-orphan')
    medical_reports = db.relationship('MedicalReport', backref='user', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        """Convert user to dictionary, excluding sensitive data"""
        return {
            'id': self.id,
            'firstName': self.first_name,
            'email': self.email,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'updatedAt': self.updated_at.isoformat() if self.updated_at else None
        }

class Patient(db.Model):
    """Patient model for family members and friends"""
    __tablename__ = 'patients'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    relationship = db.Column(db.String(50), nullable=False)
    date_of_birth = db.Column(db.Date, nullable=True)
    gender = db.Column(db.String(20), nullable=True)
    notes = db.Column(db.Text, nullable=True)
    passcode = db.Column(db.String(255), nullable=True)  # Separate passcode for each patient profile
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    health_records = db.relationship('HealthRecord', backref='patient', lazy=True, cascade='all, delete-orphan')
    medical_reports = db.relationship('MedicalReport', backref='patient', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        """Convert patient to dictionary"""
        return {
            'id': self.id,
            'userId': self.user_id,
            'name': self.name,
            'relationship': self.relationship,
            'dateOfBirth': self.date_of_birth.isoformat() if self.date_of_birth else None,
            'gender': self.gender,
            'notes': self.notes,
            'hasPasscode': self.passcode is not None,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'updatedAt': self.updated_at.isoformat() if self.updated_at else None
        }

class HealthRecord(db.Model):
    """Health record model for symptoms, diagnoses, etc."""
    __tablename__ = 'health_records'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=True)
    type = db.Column(db.String(50), nullable=False)  # symptom, diagnosis, medication, appointment
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    date = db.Column(db.Date, nullable=False)
    severity = db.Column(db.String(20), nullable=True)  # low, medium, high
    medications = db.Column(db.Text, nullable=True)  # JSON string or comma-separated
    notes = db.Column(db.Text, nullable=True)
    doctor = db.Column(db.String(100), nullable=True)
    follow_up = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert health record to dictionary"""
        return {
            'id': self.id,
            'userId': self.user_id,
            'patientId': self.patient_id,
            'type': self.type,
            'title': self.title,
            'description': self.description,
            'date': self.date.isoformat() if self.date else None,
            'severity': self.severity,
            'medications': self.medications,
            'notes': self.notes,
            'doctor': self.doctor,
            'followUp': self.follow_up,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'updatedAt': self.updated_at.isoformat() if self.updated_at else None
        }

class SelectedProfile(db.Model):
    """Model to track currently selected profile for each user"""
    __tablename__ = 'selected_profiles'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    profile_type = db.Column(db.String(20), nullable=False)  # 'self' or 'patient'
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert selected profile to dictionary"""
        return {
            'id': self.id,
            'userId': self.user_id,
            'profileType': self.profile_type,
            'patientId': self.patient_id,
            'updatedAt': self.updated_at.isoformat() if self.updated_at else None
        }

class DailyEntry(db.Model):
    """Model for daily health entries (diet, sleep, water, exercise)"""
    __tablename__ = 'daily_entries'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=True)
    date = db.Column(db.Date, nullable=False)
    diet = db.Column(db.Float, nullable=False)  # Diet compliance percentage
    sleep = db.Column(db.Float, nullable=False)  # Sleep hours
    water = db.Column(db.Float, nullable=False)  # Water intake (glasses)
    exercise = db.Column(db.Float, nullable=False)  # Exercise minutes
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert daily entry to dictionary"""
        return {
            'id': self.id,
            'userId': self.user_id,
            'patientId': self.patient_id,
            'date': self.date.isoformat() if self.date else None,
            'diet': self.diet,
            'sleep': self.sleep,
            'water': self.water,
            'exercise': self.exercise,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'updatedAt': self.updated_at.isoformat() if self.updated_at else None
        }

class MedicalReport(db.Model):
    """Model for medical reports (PDFs, images, documents)"""
    __tablename__ = 'medical_reports'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    date = db.Column(db.Date, nullable=False)
    file_name = db.Column(db.String(255), nullable=False)
    file_data = db.Column(db.Text, nullable=False)  # Base64 encoded file
    file_type = db.Column(db.String(100), nullable=False)  # MIME type
    file_size = db.Column(db.Integer, nullable=True)  # File size in bytes
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert medical report to dictionary"""
        return {
            'id': self.id,
            'userId': self.user_id,
            'patientId': self.patient_id,
            'title': self.title,
            'description': self.description,
            'date': self.date.isoformat() if self.date else None,
            'fileName': self.file_name,
            'fileData': self.file_data,
            'fileType': self.file_type,
            'fileSize': self.file_size,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'updatedAt': self.updated_at.isoformat() if self.updated_at else None
        }

