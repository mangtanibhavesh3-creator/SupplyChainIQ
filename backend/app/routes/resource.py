
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.routes.common import get_record, save_record
from app.routes.auth import get_current_user
from app.services.permissions import require_roles


def make_resource_router(
    prefix,
    tag,
    model,
    create_schema,
    out_schema,
    create_roles,
    update_roles
):
    router = APIRouter(prefix=prefix, tags=[tag])

    @router.post(
        "/", response_model=out_schema, status_code=201
    )
    def create_record(
        data: create_schema,
        db: Session = Depends(get_db),
        user=Depends(require_roles(*create_roles))
    ):
        record = model(**data.model_dump())
        return save_record(db, record)

    @router.get("/", response_model=list[out_schema])
    def list_records(
        skip: int = 0,
        limit: int = 100,
        db: Session = Depends(get_db),
        user=Depends(get_current_user)
    ):
        return (
            db.query(model)
            .order_by(model.id)
            .offset(max(0, skip))
            .limit(max(1, min(limit, 500)))
            .all()
        )

    @router.get("/{record_id}", response_model=out_schema)
    def get_one(
        record_id: int,
        db: Session = Depends(get_db),
        user=Depends(get_current_user)
    ):
        return get_record(db, model, record_id)

    @router.put("/{record_id}", response_model=out_schema)
    def replace_record(
        record_id: int,
        data: create_schema,
        db: Session = Depends(get_db),
        user=Depends(require_roles(*update_roles))
    ):
        record = get_record(db, model, record_id)

        for key, value in data.model_dump().items():
            setattr(record, key, value)

        return save_record(db, record)

    return router
