"""
Migration script to create daily_entries table
"""
from auth_api import app
from models import db, DailyEntry
import sqlite3

def migrate_database():
    """Create daily_entries table if it doesn't exist"""
    with app.app_context():
        try:
            # Create all tables (this will only create tables that don't exist)
            db.create_all()
            print("✓ Daily entries table created successfully")
        except Exception as e:
            print(f"Error creating table: {e}")

if __name__ == '__main__':
    migrate_database()

