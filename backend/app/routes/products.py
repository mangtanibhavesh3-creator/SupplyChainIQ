
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.product import Product
from app.models.supplier import Supplier
from app.schemas.product import ProductCreate, ProductUpdate, ProductOut
from app.routes.common import get_record, save_record
from app.routes.auth import get_current_user
from app.services.permissions import require_roles

router = APIRouter(prefix="/products", tags=["Products"])


@router.post("/", response_model=ProductOut, status_code=201)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "inventory_manager"))
):
    if data.supplier_id is not None:
        get_record(db, Supplier, data.supplier_id)

    product = Product(**data.model_dump())
    return save_record(db, product)


@router.get("/", response_model=list[ProductOut])
def list_products(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    return (
        db.query(Product)
        .order_by(Product.id)
        .offset(max(0, skip))
        .limit(max(1, min(limit, 500)))
        .all()
    )


@router.get("/{product_id}", response_model=ProductOut)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    return get_record(db, Product, product_id)


@router.patch("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int,
    data: ProductUpdate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "inventory_manager"))
):
    product = get_record(db, Product, product_id)

    changes = data.model_dump(exclude_unset=True)

    required_fields = {
        "name", "category", "unit_price",
        "reorder_level", "is_active"
    }

    if any(
        key in changes and changes[key] is None
        for key in required_fields
    ):
        raise HTTPException(
            status_code=422,
            detail="Required fields cannot be null"
        )

    if changes.get("supplier_id") is not None:
        get_record(db, Supplier, changes["supplier_id"])

    for key, value in changes.items():
        setattr(product, key, value)

    return save_record(db, product)
