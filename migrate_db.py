"""
Migration script to add passcode column to patients table
"""
from auth_api import app
from models import db, Patient
import sqlite3

def migrate_database():
    """Add passcode column to patients table if it doesn't exist"""
    with app.app_context():
        # Check if column exists
        conn = sqlite3.connect('healthbot.db')
        cursor = conn.cursor()
        
        # Get table info
        cursor.execute("PRAGMA table_info(patients)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'passcode' not in columns:
            print("Adding 'passcode' column to patients table...")
            try:
                cursor.execute("ALTER TABLE patients ADD COLUMN passcode VARCHAR(255)")
                conn.commit()
                print("✓ Successfully added 'passcode' column to patients table")
            except Exception as e:
                print(f"Error adding column: {e}")
                conn.rollback()
        else:
            print("✓ 'passcode' column already exists in patients table")
        
        conn.close()

if __name__ == '__main__':
    migrate_database()

