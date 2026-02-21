from flask import Flask, request, jsonify
from flask_cors import CORS
import jwt
import bcrypt
from datetime import datetime, timedelta, date
import os
from functools import wraps
from models import db, User, Patient, HealthRecord, SelectedProfile, DailyEntry, MedicalReport
from database import init_db

app = Flask(__name__)
CORS(app)

# Secret key for JWT (in production, use environment variable)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'your-secret-key-here')

# Initialize database
init_db(app)

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            if token.startswith('Bearer '):
                token = token[7:]
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            current_user = User.query.get(data['user_id'])
            
            if not current_user:
                return jsonify({'message': 'User not found!'}), 401
                
        except Exception as e:
            return jsonify({'message': 'Token is invalid!'}), 401
        
        return f(current_user, *args, **kwargs)
    
    return decorated

@app.route('/api/auth/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['firstName', 'email', 'password']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'message': f'{field} is required'}), 400
        
        # Check if user already exists
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user:
            return jsonify({'message': 'User already exists'}), 400
        
        # Hash password
        hashed_password = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())
        
        # Create new user
        new_user = User(
            first_name=data['firstName'],
            email=data['email'],
            password=hashed_password.decode('utf-8'),
            passcode=None
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        # Generate JWT token
        token = jwt.encode({
            'user_id': new_user.id,
            'exp': datetime.utcnow() + timedelta(days=7)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        return jsonify({
            'message': 'User created successfully',
            'token': token,
            'user': new_user.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error creating user: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to create user: {str(e)}'}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        
        if not data.get('email') or not data.get('password'):
            return jsonify({'message': 'Email and password are required'}), 400
        
        # Find user
        user = User.query.filter_by(email=data['email']).first()
        
        if not user:
            return jsonify({'message': 'Invalid credentials'}), 401
        
        # Check password
        if not bcrypt.checkpw(data['password'].encode('utf-8'), user.password.encode('utf-8')):
            return jsonify({'message': 'Invalid credentials'}), 401
        
        # Generate JWT token
        token = jwt.encode({
            'user_id': user.id,
            'exp': datetime.utcnow() + timedelta(days=7)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        # Check if passcode is set (for MFA flow)
        has_passcode = user.passcode is not None
        
        return jsonify({
            'message': 'Login successful',
            'token': token,
            'user': user.to_dict(),
            'requiresPasscode': has_passcode
        }), 200
        
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/auth/profile', methods=['PUT'])
@token_required
def update_profile(current_user):
    try:
        data = request.get_json()
        
        # Update user data
        if 'firstName' in data:
            current_user.first_name = data['firstName']
        if 'email' in data:
            # Check if email is already taken by another user
            existing = User.query.filter_by(email=data['email']).first()
            if existing and existing.id != current_user.id:
                return jsonify({'message': 'Email already in use'}), 400
            current_user.email = data['email']
        
        current_user.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Profile updated successfully',
            'user': current_user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error creating patient: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to create patient: {str(e)}'}), 500

@app.route('/api/auth/change-password', methods=['PUT'])
@token_required
def change_password(current_user):
    try:
        data = request.get_json()
        
        if not data.get('currentPassword') or not data.get('newPassword'):
            return jsonify({'message': 'Current password and new password are required'}), 400
        
        # Check current password
        if not bcrypt.checkpw(data['currentPassword'].encode('utf-8'), current_user.password.encode('utf-8')):
            return jsonify({'message': 'Current password is incorrect'}), 401
        
        # Hash new password
        hashed_password = bcrypt.hashpw(data['newPassword'].encode('utf-8'), bcrypt.gensalt())
        current_user.password = hashed_password.decode('utf-8')
        current_user.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({'message': 'Password changed successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error creating patient: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to create patient: {str(e)}'}), 500

@app.route('/api/auth/forgot-password', methods=['POST'])
def forgot_password():
    try:
        data = request.get_json()
        
        if not data.get('email'):
            return jsonify({'message': 'Email is required'}), 400
        
        # Check if user exists
        user = User.query.filter_by(email=data['email']).first()
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        # In a real application, you would send an email with a reset link
        # For now, we'll just return a success message
        return jsonify({'message': 'Password reset email sent'}), 200
        
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/auth/reset-password', methods=['POST'])
def reset_password():
    try:
        data = request.get_json()
        
        if not data.get('token') or not data.get('newPassword'):
            return jsonify({'message': 'Token and new password are required'}), 400
        
        # In a real application, you would verify the token
        # For now, we'll just return a success message
        return jsonify({'message': 'Password reset successfully'}), 200
        
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/auth/me', methods=['GET'])
@token_required
def get_current_user(current_user):
    try:
        return jsonify({'user': current_user.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/auth/setup-passcode', methods=['POST'])
@token_required
def setup_passcode(current_user):
    try:
        data = request.get_json()
        
        if not data.get('passcode') or not data.get('confirmPasscode'):
            return jsonify({'message': 'Passcode and confirmation are required'}), 400
        
        passcode = data['passcode']
        confirm_passcode = data['confirmPasscode']
        profile_type = data.get('profileType', 'self')  # 'self' or 'patient'
        patient_id = data.get('patientId')
        
        # Validate 4-digit passcode
        if not passcode.isdigit() or len(passcode) != 4:
            return jsonify({'message': 'Passcode must be exactly 4 digits'}), 400
        
        if passcode != confirm_passcode:
            return jsonify({'message': 'Passcodes do not match'}), 400
        
        # Hash passcode
        hashed_passcode = bcrypt.hashpw(passcode.encode('utf-8'), bcrypt.gensalt())
        
        # Set passcode based on profile type
        if profile_type == 'patient' and patient_id:
            # Set passcode for patient profile
            patient = Patient.query.filter_by(id=patient_id, user_id=current_user.id).first()
            if not patient:
                return jsonify({'message': 'Patient not found'}), 404
            patient.passcode = hashed_passcode.decode('utf-8')
            patient.updated_at = datetime.utcnow()
        else:
            # Set passcode for user (self profile)
            current_user.passcode = hashed_passcode.decode('utf-8')
            current_user.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Passcode set successfully',
            'user': current_user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error creating patient: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to create patient: {str(e)}'}), 500

@app.route('/api/auth/verify-passcode', methods=['POST'])
@token_required
def verify_passcode(current_user):
    try:
        data = request.get_json()
        
        if not data.get('passcode'):
            return jsonify({'message': 'Passcode is required'}), 400
        
        passcode = data['passcode']
        profile_type = data.get('profileType', 'self')  # 'self' or 'patient'
        patient_id = data.get('patientId')
        
        # Validate 4-digit passcode format
        if not passcode.isdigit() or len(passcode) != 4:
            return jsonify({'message': 'Passcode must be exactly 4 digits'}), 400
        
        # Verify passcode based on profile type
        passcode_valid = False
        if profile_type == 'patient' and patient_id:
            # Verify patient passcode
            patient = Patient.query.filter_by(id=patient_id, user_id=current_user.id).first()
            if not patient:
                return jsonify({'message': 'Patient not found'}), 404
            if not patient.passcode:
                return jsonify({'message': 'No passcode set for this profile'}), 400
            passcode_valid = bcrypt.checkpw(passcode.encode('utf-8'), patient.passcode.encode('utf-8'))
        else:
            # Verify user (self) passcode
            if not current_user.passcode:
                return jsonify({'message': 'No passcode set for this profile'}), 400
            passcode_valid = bcrypt.checkpw(passcode.encode('utf-8'), current_user.passcode.encode('utf-8'))
        
        if not passcode_valid:
            return jsonify({'message': 'Invalid passcode'}), 401
        
        # Generate a new token with passcode verified flag
        token = jwt.encode({
            'user_id': current_user.id,
            'passcode_verified': True,
            'exp': datetime.utcnow() + timedelta(days=7)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        return jsonify({
            'message': 'Passcode verified successfully',
            'token': token,
            'user': current_user.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/auth/check-passcode-status', methods=['GET'])
@token_required
def check_passcode_status(current_user):
    try:
        profile_type = request.args.get('profileType', 'self')
        patient_id = request.args.get('patientId', type=int)
        
        has_passcode = False
        if profile_type == 'patient' and patient_id:
            patient = Patient.query.filter_by(id=patient_id, user_id=current_user.id).first()
            if patient:
                has_passcode = patient.passcode is not None
        else:
            has_passcode = current_user.passcode is not None
        
        return jsonify({
            'hasPasscode': has_passcode
        }), 200
        
    except Exception as e:
        return jsonify({'message': str(e)}), 500

# Patient Management Endpoints
@app.route('/api/patients', methods=['GET'])
@token_required
def get_patients(current_user):
    try:
        patients = Patient.query.filter_by(user_id=current_user.id).all()
        return jsonify({
            'patients': [patient.to_dict() for patient in patients]
        }), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/patients', methods=['POST'])
@token_required
def create_patient(current_user):
    try:
        data = request.get_json()
        
        if not data.get('name') or not data.get('relationship'):
            return jsonify({'message': 'Name and relationship are required'}), 400
        
        date_of_birth = None
        if data.get('dateOfBirth'):
            try:
                date_of_birth = datetime.strptime(data['dateOfBirth'], '%Y-%m-%d').date()
            except:
                pass
        
        new_patient = Patient(
            user_id=current_user.id,
            name=data['name'],
            relationship=data['relationship'],
            date_of_birth=date_of_birth,
            gender=data.get('gender'),
            notes=data.get('notes')
        )
        
        db.session.add(new_patient)
        db.session.commit()
        
        return jsonify({
            'message': 'Patient created successfully',
            'patient': new_patient.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error creating patient: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to create patient: {str(e)}'}), 500

@app.route('/api/patients/<int:patient_id>', methods=['PUT'])
@token_required
def update_patient(current_user, patient_id):
    try:
        patient = Patient.query.filter_by(id=patient_id, user_id=current_user.id).first()
        
        if not patient:
            return jsonify({'message': 'Patient not found'}), 404
        
        data = request.get_json()
        
        if 'name' in data:
            patient.name = data['name']
        if 'relationship' in data:
            patient.relationship = data['relationship']
        if 'gender' in data:
            patient.gender = data['gender']
        if 'notes' in data:
            patient.notes = data['notes']
        if 'dateOfBirth' in data:
            if data['dateOfBirth']:
                try:
                    patient.date_of_birth = datetime.strptime(data['dateOfBirth'], '%Y-%m-%d').date()
                except:
                    pass
            else:
                patient.date_of_birth = None
        
        patient.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Patient updated successfully',
            'patient': patient.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error creating patient: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to create patient: {str(e)}'}), 500

@app.route('/api/patients/<int:patient_id>', methods=['DELETE'])
@token_required
def delete_patient(current_user, patient_id):
    try:
        patient = Patient.query.filter_by(id=patient_id, user_id=current_user.id).first()
        
        if not patient:
            return jsonify({'message': 'Patient not found'}), 404
        
        db.session.delete(patient)
        db.session.commit()
        
        return jsonify({'message': 'Patient deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error creating patient: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to create patient: {str(e)}'}), 500

# Selected Profile Endpoints
@app.route('/api/selected-profile', methods=['GET'])
@token_required
def get_selected_profile(current_user):
    try:
        selected = SelectedProfile.query.filter_by(user_id=current_user.id).first()
        
        if not selected:
            # Return default (self)
            return jsonify({
                'profileType': 'self',
                'patientId': None
            }), 200
        
        return jsonify(selected.to_dict()), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/selected-profile', methods=['POST'])
@token_required
def set_selected_profile(current_user):
    try:
        data = request.get_json()
        
        profile_type = data.get('profileType', 'self')
        patient_id = data.get('patientId')
        
        # Validate patient_id if profile_type is 'patient'
        if profile_type == 'patient' and patient_id:
            patient = Patient.query.filter_by(id=patient_id, user_id=current_user.id).first()
            if not patient:
                return jsonify({'message': 'Patient not found'}), 404
        
        # Update or create selected profile
        selected = SelectedProfile.query.filter_by(user_id=current_user.id).first()
        
        if selected:
            selected.profile_type = profile_type
            selected.patient_id = patient_id if profile_type == 'patient' else None
            selected.updated_at = datetime.utcnow()
        else:
            selected = SelectedProfile(
                user_id=current_user.id,
                profile_type=profile_type,
                patient_id=patient_id if profile_type == 'patient' else None
            )
            db.session.add(selected)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Profile selected successfully',
            'selectedProfile': selected.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error creating patient: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to create patient: {str(e)}'}), 500

# Health Records Endpoints
@app.route('/api/health-records', methods=['GET'])
@token_required
def get_health_records(current_user):
    try:
        patient_id = request.args.get('patientId', type=int)
        
        query = HealthRecord.query.filter_by(user_id=current_user.id)
        if patient_id:
            query = query.filter_by(patient_id=patient_id)
        
        records = query.order_by(HealthRecord.date.desc()).all()
        
        return jsonify({
            'healthRecords': [record.to_dict() for record in records]
        }), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/health-records', methods=['POST'])
@token_required
def create_health_record(current_user):
    try:
        data = request.get_json()
        
        if not data.get('title') or not data.get('type') or not data.get('date'):
            return jsonify({'message': 'Title, type, and date are required'}), 400
        
        record_date = None
        if data.get('date'):
            try:
                record_date = datetime.strptime(data['date'], '%Y-%m-%d').date()
            except:
                pass
        
        new_record = HealthRecord(
            user_id=current_user.id,
            patient_id=data.get('patientId'),
            type=data['type'],
            title=data['title'],
            description=data.get('description'),
            date=record_date or date.today(),
            severity=data.get('severity'),
            medications=data.get('medications'),
            notes=data.get('notes'),
            doctor=data.get('doctor'),
            follow_up=data.get('followUp')
        )
        
        db.session.add(new_record)
        db.session.commit()
        
        return jsonify({
            'message': 'Health record created successfully',
            'healthRecord': new_record.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error creating health record: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to create health record: {str(e)}'}), 500

@app.route('/api/health-records/<int:record_id>', methods=['PUT'])
@token_required
def update_health_record(current_user, record_id):
    try:
        record = HealthRecord.query.filter_by(id=record_id, user_id=current_user.id).first()
        
        if not record:
            return jsonify({'message': 'Health record not found'}), 404
        
        data = request.get_json()
        
        if 'title' in data:
            record.title = data['title']
        if 'type' in data:
            record.type = data['type']
        if 'description' in data:
            record.description = data['description']
        if 'severity' in data:
            record.severity = data['severity']
        if 'medications' in data:
            record.medications = data['medications']
        if 'notes' in data:
            record.notes = data['notes']
        if 'doctor' in data:
            record.doctor = data['doctor']
        if 'followUp' in data:
            record.follow_up = data['followUp']
        if 'date' in data:
            if data['date']:
                try:
                    record.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
                except:
                    pass
        
        record.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Health record updated successfully',
            'healthRecord': record.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error updating health record: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to update health record: {str(e)}'}), 500

@app.route('/api/health-records/<int:record_id>', methods=['DELETE'])
@token_required
def delete_health_record(current_user, record_id):
    try:
        record = HealthRecord.query.filter_by(id=record_id, user_id=current_user.id).first()
        
        if not record:
            return jsonify({'message': 'Health record not found'}), 404
        
        db.session.delete(record)
        db.session.commit()
        
        return jsonify({'message': 'Health record deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error deleting health record: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to delete health record: {str(e)}'}), 500

# Daily Entries Endpoints
@app.route('/api/daily-entries', methods=['GET'])
@token_required
def get_daily_entries(current_user):
    try:
        patient_id = request.args.get('patientId', type=int)
        start_date = request.args.get('startDate')
        end_date = request.args.get('endDate')
        
        query = DailyEntry.query.filter_by(user_id=current_user.id)
        
        if patient_id:
            query = query.filter_by(patient_id=patient_id)
        else:
            query = query.filter_by(patient_id=None)  # Only user's own entries
        
        if start_date:
            try:
                start = datetime.strptime(start_date, '%Y-%m-%d').date()
                query = query.filter(DailyEntry.date >= start)
            except:
                pass
        
        if end_date:
            try:
                end = datetime.strptime(end_date, '%Y-%m-%d').date()
                query = query.filter(DailyEntry.date <= end)
            except:
                pass
        
        entries = query.order_by(DailyEntry.date.desc()).all()
        
        return jsonify({
            'dailyEntries': [entry.to_dict() for entry in entries]
        }), 200
    except Exception as e:
        import traceback
        print(f"Error getting daily entries: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': str(e)}), 500

@app.route('/api/daily-entries', methods=['POST'])
@token_required
def create_daily_entry(current_user):
    try:
        data = request.get_json()
        
        if not all(key in data for key in ['date', 'diet', 'sleep', 'water', 'exercise']):
            return jsonify({'message': 'Date, diet, sleep, water, and exercise are required'}), 400
        
        entry_date = None
        if data.get('date'):
            try:
                entry_date = datetime.strptime(data['date'], '%Y-%m-%d').date()
            except:
                return jsonify({'message': 'Invalid date format. Use YYYY-MM-DD'}), 400
        
        patient_id = data.get('patientId')
        if patient_id:
            # Verify patient belongs to user
            patient = Patient.query.filter_by(id=patient_id, user_id=current_user.id).first()
            if not patient:
                return jsonify({'message': 'Patient not found'}), 404
        
        # Check if entry for this date already exists
        existing_entry = DailyEntry.query.filter_by(
            user_id=current_user.id,
            patient_id=patient_id,
            date=entry_date
        ).first()
        
        if existing_entry:
            # Update existing entry
            existing_entry.diet = float(data['diet'])
            existing_entry.sleep = float(data['sleep'])
            existing_entry.water = float(data['water'])
            existing_entry.exercise = float(data['exercise'])
            existing_entry.updated_at = datetime.utcnow()
            db.session.commit()
            
            return jsonify({
                'message': 'Daily entry updated successfully',
                'dailyEntry': existing_entry.to_dict()
            }), 200
        
        # Create new entry
        new_entry = DailyEntry(
            user_id=current_user.id,
            patient_id=patient_id,
            date=entry_date,
            diet=float(data['diet']),
            sleep=float(data['sleep']),
            water=float(data['water']),
            exercise=float(data['exercise'])
        )
        
        db.session.add(new_entry)
        db.session.commit()
        
        return jsonify({
            'message': 'Daily entry created successfully',
            'dailyEntry': new_entry.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error creating daily entry: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to create daily entry: {str(e)}'}), 500

@app.route('/api/daily-entries/<int:entry_id>', methods=['PUT'])
@token_required
def update_daily_entry(current_user, entry_id):
    try:
        entry = DailyEntry.query.filter_by(id=entry_id, user_id=current_user.id).first()
        
        if not entry:
            return jsonify({'message': 'Daily entry not found'}), 404
        
        data = request.get_json()
        
        if 'diet' in data:
            entry.diet = float(data['diet'])
        if 'sleep' in data:
            entry.sleep = float(data['sleep'])
        if 'water' in data:
            entry.water = float(data['water'])
        if 'exercise' in data:
            entry.exercise = float(data['exercise'])
        if 'date' in data:
            try:
                entry.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
            except:
                pass
        
        entry.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Daily entry updated successfully',
            'dailyEntry': entry.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error updating daily entry: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': str(e)}), 500

@app.route('/api/daily-entries/<int:entry_id>', methods=['DELETE'])
@token_required
def delete_daily_entry(current_user, entry_id):
    try:
        entry = DailyEntry.query.filter_by(id=entry_id, user_id=current_user.id).first()
        
        if not entry:
            return jsonify({'message': 'Daily entry not found'}), 404
        
        db.session.delete(entry)
        db.session.commit()
        
        return jsonify({'message': 'Daily entry deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error deleting daily entry: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': str(e)}), 500

# Medical Reports Endpoints
@app.route('/api/medical-reports', methods=['GET'])
@token_required
def get_medical_reports(current_user):
    try:
        patient_id = request.args.get('patientId', type=int)
        
        query = MedicalReport.query.filter_by(user_id=current_user.id)
        
        if patient_id:
            query = query.filter_by(patient_id=patient_id)
        else:
            query = query.filter_by(patient_id=None)  # Only user's own reports
        
        reports = query.order_by(MedicalReport.date.desc(), MedicalReport.created_at.desc()).all()
        
        return jsonify({
            'medicalReports': [report.to_dict() for report in reports]
        }), 200
    except Exception as e:
        import traceback
        print(f"Error getting medical reports: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': str(e)}), 500

@app.route('/api/medical-reports', methods=['POST'])
@token_required
def create_medical_report(current_user):
    try:
        data = request.get_json()
        
        if not data.get('title') or not data.get('date') or not data.get('fileName') or not data.get('fileData'):
            return jsonify({'message': 'Title, date, fileName, and fileData are required'}), 400
        
        report_date = None
        if data.get('date'):
            try:
                report_date = datetime.strptime(data['date'], '%Y-%m-%d').date()
            except:
                return jsonify({'message': 'Invalid date format. Use YYYY-MM-DD'}), 400
        
        patient_id = data.get('patientId')
        if patient_id:
            # Verify patient belongs to user
            patient = Patient.query.filter_by(id=patient_id, user_id=current_user.id).first()
            if not patient:
                return jsonify({'message': 'Patient not found'}), 404
        
        # Calculate file size from base64 data
        file_size = len(data['fileData']) if data.get('fileData') else None
        
        new_report = MedicalReport(
            user_id=current_user.id,
            patient_id=patient_id,
            title=data['title'],
            description=data.get('description'),
            date=report_date,
            file_name=data['fileName'],
            file_data=data['fileData'],  # Base64 encoded
            file_type=data.get('fileType', 'application/octet-stream'),
            file_size=file_size
        )
        
        db.session.add(new_report)
        db.session.commit()
        
        return jsonify({
            'message': 'Medical report created successfully',
            'medicalReport': new_report.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error creating medical report: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': f'Failed to create medical report: {str(e)}'}), 500

@app.route('/api/medical-reports/<int:report_id>', methods=['PUT'])
@token_required
def update_medical_report(current_user, report_id):
    try:
        report = MedicalReport.query.filter_by(id=report_id, user_id=current_user.id).first()
        
        if not report:
            return jsonify({'message': 'Medical report not found'}), 404
        
        data = request.get_json()
        
        if 'title' in data:
            report.title = data['title']
        if 'description' in data:
            report.description = data['description']
        if 'date' in data:
            try:
                report.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
            except:
                pass
        
        report.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Medical report updated successfully',
            'medicalReport': report.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error updating medical report: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': str(e)}), 500

@app.route('/api/medical-reports/<int:report_id>', methods=['DELETE'])
@token_required
def delete_medical_report(current_user, report_id):
    try:
        report = MedicalReport.query.filter_by(id=report_id, user_id=current_user.id).first()
        
        if not report:
            return jsonify({'message': 'Medical report not found'}), 404
        
        db.session.delete(report)
        db.session.commit()
        
        return jsonify({'message': 'Medical report deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error deleting medical report: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': str(e)}), 500

# Report Password Management
@app.route('/api/medical-reports/password', methods=['GET'])
@token_required
def get_report_password(current_user):
    try:
        # Get password from user model or return default
        # For now, we'll store it in a separate field or use a default
        # In production, this should be encrypted
        return jsonify({
            'hasPassword': current_user.report_password is not None,
            'message': 'Password status retrieved'
        }), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/medical-reports/password', methods=['POST'])
@token_required
def set_report_password(current_user):
    try:
        data = request.get_json()
        
        if not data.get('password'):
            return jsonify({'message': 'Password is required'}), 400
        
        # Hash password (simple hash for now, use bcrypt in production)
        import hashlib
        hashed_password = hashlib.sha256(data['password'].encode()).hexdigest()
        
        # Add report_password field to User model if not exists
        # For now, we'll use a simple approach
        current_user.report_password = hashed_password
        current_user.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Report password set successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error setting report password: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'message': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5002)
