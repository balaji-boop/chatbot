"""
Migration script to create medical_reports table and add report_password to users
"""
from auth_api import app
from models import db, MedicalReport, User
import sqlite3

def migrate_database():
    """Create medical_reports table and add report_password column to users"""
    with app.app_context():
        try:
            # Create all tables (this will only create tables that don't exist)
            db.create_all()
            
            # Add report_password column to users table if it doesn't exist
            conn = sqlite3.connect('healthbot.db')
            cursor = conn.cursor()
            
            # Get table info
            cursor.execute("PRAGMA table_info(users)")
            columns = [column[1] for column in cursor.fetchall()]
            
            if 'report_password' not in columns:
                print("Adding 'report_password' column to users table...")
                try:
                    cursor.execute("ALTER TABLE users ADD COLUMN report_password VARCHAR(255)")
                    conn.commit()
                    print("✓ Successfully added 'report_password' column to users table")
                except Exception as e:
                    print(f"Error adding column: {e}")
                    conn.rollback()
            else:
                print("✓ 'report_password' column already exists in users table")
            
            conn.close()
            
            print("✓ Medical reports table created successfully")
        except Exception as e:
            print(f"Error creating table: {e}")

if __name__ == '__main__':
    migrate_database()

