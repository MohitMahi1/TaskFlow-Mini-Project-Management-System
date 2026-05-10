from database import engine
from sqlalchemy import text

def run_migration():
    with engine.connect() as conn:
        conn.execute(text("ALTER TABLE tasks MODIFY COLUMN due_date DATETIME;"))
        conn.commit()
        print("Migration successful")

if __name__ == "__main__":
    run_migration()
