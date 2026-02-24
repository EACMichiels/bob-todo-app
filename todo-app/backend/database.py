from models import db

def init_db(app):
    """Initialize the database"""
    with app.app_context():
        # Create all tables
        db.create_all()
        print("Database initialized successfully!")

def reset_db(app):
    """Reset the database (drop all tables and recreate)"""
    with app.app_context():
        db.drop_all()
        db.create_all()
        print("Database reset successfully!")

# Made with Bob
