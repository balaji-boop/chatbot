# Authentication Setup Guide

This guide will help you set up the login/signup functionality for your SmartHealthBot application.

## Features Implemented

### Frontend Components
- **Login Component** (`src/components/Login.jsx`)
  - Email and password authentication
  - Form validation
  - Password visibility toggle
  - Responsive design with Material-UI
  - Error handling and user feedback

- **Signup Component** (`src/components/Signup.jsx`)
  - Complete user registration form
  - Personal information collection
  - Password confirmation
  - Terms and conditions agreement
  - Form validation

- **Authentication Context** (`src/contexts/AuthContext.jsx`)
  - Global authentication state management
  - User session persistence
  - Authentication methods (login, register, logout)

- **Protected Routes** (`src/components/ProtectedRoute.jsx`)
  - Route protection for authenticated users
  - Automatic redirect to login for unauthenticated users

- **Updated Layout** (`src/components/Layout.jsx`)
  - User profile menu
  - Logout functionality
  - User information display

### Backend API
- **Authentication Service** (`src/services/authService.js`)
  - API communication layer
  - Token management
  - User session handling

- **Backend API** (`backend/auth_api.py`)
  - User registration endpoint
  - User login endpoint
  - Profile management
  - Password change functionality
  - JWT token-based authentication

## Setup Instructions

### 1. Frontend Setup (Already Complete)
The frontend authentication components are already integrated into your React application. The app now includes:
- Login page at `/login`
- Signup page at `/signup`
- Protected routes for all main features
- User authentication state management

### 2. Backend Setup

#### Install Python Dependencies
```bash
cd backend
pip install -r requirements_auth.txt
```

#### Start the Authentication Server
**Windows:**
```bash
backend/start_auth_server.bat
```

**Linux/Mac:**
```bash
./backend/start_auth_server.sh
```

The server will start on `http://localhost:5000`

### 3. API Endpoints

The authentication server provides the following endpoints:

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/forgot-password` - Forgot password
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/me` - Get current user

### 4. Environment Configuration

Update the `API_BASE_URL` in `src/services/authService.js` if your backend runs on a different port:

```javascript
const API_BASE_URL = 'http://localhost:5000/api'; // Change if needed
```

## Usage

### User Registration
1. Navigate to `/signup`
2. Fill in the registration form with:
   - First Name and Last Name
   - Email Address
   - Date of Birth
   - Gender
   - Phone Number
   - Password and Confirm Password
   - Agree to Terms and Conditions
3. Click "Create Account"

### User Login
1. Navigate to `/login`
2. Enter email and password
3. Click "Sign In"

### Protected Features
All main application features are now protected:
- SmartHealthBot Chat (`/`)
- Dashboard (`/dashboard`)
- Health Records (`/health-records`)
- Diet Planner (`/diet-planner`)
- Mental Health (`/mental-health`)

### User Profile
- Click on your name in the top-right corner
- Access profile menu
- Logout functionality

## Security Features

- **Password Hashing**: Passwords are hashed using bcrypt
- **JWT Tokens**: Secure token-based authentication
- **Token Expiration**: Tokens expire after 7 days
- **Input Validation**: Form validation on both frontend and backend
- **CORS Support**: Cross-origin requests enabled

## Database Integration

The current implementation uses an in-memory database (Python list). For production, you should:

1. **Replace with a real database** (PostgreSQL, MySQL, MongoDB)
2. **Add database models** using SQLAlchemy or similar
3. **Implement proper migrations**
4. **Add database connection pooling**

Example with SQLAlchemy:
```python
from sqlalchemy import create_engine, Column, Integer, String, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

Base = declarative_base()

class User(Base):
    __tablename__ = 'users'
    
    id = Column(Integer, primary_key=True)
    email = Column(String(120), unique=True, nullable=False)
    password = Column(String(255), nullable=False)
    firstName = Column(String(50), nullable=False)
    lastName = Column(String(50), nullable=False)
    # ... other fields
```

## Production Considerations

1. **Environment Variables**: Use environment variables for secrets
2. **HTTPS**: Always use HTTPS in production
3. **Rate Limiting**: Implement rate limiting for auth endpoints
4. **Email Verification**: Add email verification for new accounts
5. **Password Reset**: Implement proper password reset with email
6. **Session Management**: Add session timeout and refresh tokens
7. **Logging**: Add comprehensive logging for security events

## Testing

You can test the authentication system by:

1. Starting both frontend and backend servers
2. Navigating to the application
3. Trying to access protected routes (should redirect to login)
4. Creating a new account
5. Logging in with the new account
6. Accessing protected features
7. Logging out

## Troubleshooting

### Common Issues

1. **CORS Errors**: Make sure the backend has CORS enabled
2. **Token Issues**: Check if the JWT secret key is consistent
3. **Database Errors**: Ensure the backend database is properly configured
4. **Port Conflicts**: Make sure port 5000 is available for the backend

### Debug Mode

To enable debug mode for the backend:
```python
app.run(debug=True, port=5000)
```

This will provide detailed error messages and auto-reload on changes.

## Next Steps

1. **Integrate with existing backend**: Connect with your disease prediction API
2. **Add user profiles**: Implement user profile management
3. **Add user preferences**: Store user health preferences and settings
4. **Add user history**: Track user interactions and health data
5. **Implement role-based access**: Add different user roles (admin, user, etc.)

## Support

If you encounter any issues:
1. Check the browser console for frontend errors
2. Check the backend console for server errors
3. Verify that all dependencies are installed
4. Ensure both servers are running on the correct ports
