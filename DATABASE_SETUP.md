# Database Setup Guide

The application now uses SQLite database with SQLAlchemy ORM for data persistence.

## Database Models

### 1. User
Stores user authentication information:
- id (Primary Key)
- first_name
- email (Unique, Indexed)
- password (Bcrypt hashed)
- passcode (Bcrypt hashed, optional)
- created_at
- updated_at

### 2. Patient
Stores family members and friends' profiles:
- id (Primary Key)
- user_id (Foreign Key to User)
- name
- relationship (Family Member, Friend, Other)
- date_of_birth (Optional)
- gender (Optional)
- notes (Optional)
- created_at
- updated_at

### 3. HealthRecord
Stores health-related records:
- id (Primary Key)
- user_id (Foreign Key to User)
- patient_id (Foreign Key to Patient, Optional)
- type (symptom, diagnosis, medication, appointment)
- title
- description
- date
- severity (low, medium, high)
- medications
- notes
- doctor
- follow_up
- created_at
- updated_at

### 4. SelectedProfile
Tracks currently selected profile for each user:
- id (Primary Key)
- user_id (Foreign Key to User, Unique)
- profile_type ('self' or 'patient')
- patient_id (Foreign Key to Patient, Optional)
- updated_at

## Database Location

The SQLite database file (`healthbot.db`) will be created in the `backend/` directory when the application first runs.

## API Endpoints

### User Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/setup-passcode` - Setup 4-digit passcode
- `POST /api/auth/verify-passcode` - Verify passcode
- `GET /api/auth/check-passcode-status` - Check if passcode is set
- `GET /api/auth/me` - Get current user info

### Patient Management
- `GET /api/patients` - Get all patients for current user
- `POST /api/patients` - Create new patient
- `PUT /api/patients/<id>` - Update patient
- `DELETE /api/patients/<id>` - Delete patient

### Selected Profile
- `GET /api/selected-profile` - Get currently selected profile
- `POST /api/selected-profile` - Set selected profile

### Health Records
- `GET /api/health-records` - Get health records (optional: ?patientId=<id>)
- `POST /api/health-records` - Create health record
- `PUT /api/health-records/<id>` - Update health record
- `DELETE /api/health-records/<id>` - Delete health record

## Initialization

The database is automatically initialized when the Flask app starts. Tables are created automatically if they don't exist.

## Migration

For future migrations, you can use Flask-Migrate (optional):
```bash
pip install Flask-Migrate
flask db init
flask db migrate -m "Initial migration"
flask db upgrade
```

## Backup

To backup the database:
```bash
# Copy the database file
cp backend/healthbot.db backend/healthbot_backup.db
```

## Production

For production, consider using PostgreSQL or MySQL:
1. Install the appropriate database driver
2. Update `DATABASE_URL` environment variable
3. Update `database.py` if needed

Example for PostgreSQL:
```python
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://user:password@localhost/healthbot'
```

