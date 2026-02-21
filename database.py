"""
Database initialization and configuration
"""
import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy

# Create db instance
db = SQLAlchemy()

def init_db(app):
    """Initialize the database"""
    # SQLite database configuration
    basedir = os.path.abspath(os.path.dirname(__file__))
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL') or \
        'sqlite:///' + os.path.join(basedir, 'healthbot.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Initialize database
    db.init_app(app)
    
    # Import models here to avoid circular imports
    from models import User, Patient, HealthRecord, SelectedProfile, DailyEntry, MedicalReport
    
    # Create tables
    with app.app_context():
        db.create_all()
        print("Database initialized successfully!")
        print(f"Database file: {app.config['SQLALCHEMY_DATABASE_URI']}")

