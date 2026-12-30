from app.database.connection import SessionLocal
from app.models.user import User


def promote_user():
    db = SessionLocal()

    try:
        email = input("Enter your registered email: ").strip().lower()

        user = db.query(User).filter(User.email == email).first()

        if user is None:
            print("User not found. Check your registered email.")
            return

        print(f"\nUser: {user.full_name}")
        print(f"Current role: {user.role}")

        confirmation = input("Promote this user to admin? (yes/no): ")

        if confirmation.lower() != "yes":
            print("Operation cancelled.")
            return

        user.role = "admin"
        db.commit()

        print("Success! User role updated to admin.")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    promote_user()