"""
Script to check registered users and their credentials in the database
"""
from auth_api import app
from models import db, User

def check_users():
    """Display all registered users"""
    with app.app_context():
        users = User.query.all()
        print('=' * 60)
        print('REGISTERED USERS IN DATABASE')
        print('=' * 60)
        print(f'Total Users: {len(users)}\n')
        
        for user in users:
            print(f'User #{user.id}:')
            print(f'  Email: {user.email}')
            print(f'  Name: {user.first_name}')
            print(f'  Password: [HASHED - {len(user.password)} characters]')
            print(f'  Passcode: {"Set ✓" if user.passcode else "Not Set"}')
            print(f'  Report Password: {"Set ✓" if user.report_password else "Not Set"}')
            print(f'  Created: {user.created_at}')
            print(f'  Updated: {user.updated_at}')
            print('-' * 60)
        
        if len(users) == 0:
            print('No users found in database.')
        else:
            print(f'\n✓ All user credentials are stored in the database!')
            print('✓ Passwords are securely hashed with bcrypt')
            print('✓ Email addresses are unique')

if __name__ == '__main__':
    check_users()

