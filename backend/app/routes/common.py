from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError


def get_record(db, model, record_id):
    record = db.get(model, record_id)
    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Record not found"
        )
    return record


def save_record(db, record):
    try:
        db.add(record)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Duplicate or invalid database reference"
        )
    db.refresh(record)
    return record