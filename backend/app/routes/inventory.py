from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.inventory import Inventory
from app.models.product import Product
from app.models.warehouse import Warehouse
from app.schemas.inventory import (
    InventoryCreate, InventoryUpdate, InventoryOut
)
from app.routes.common import get_record, save_record

router = APIRouter(prefix="/inventory", tags=["Inventory"])


@router.post("/", response_model=InventoryOut, status_code=201)
def create_inventory(
    data: InventoryCreate,
    db: Session = Depends(get_db)
):
    get_record(db, Product, data.product_id)
    get_record(db, Warehouse, data.warehouse_id)

    existing = db.query(Inventory).filter(
        Inventory.product_id == data.product_id,
        Inventory.warehouse_id == data.warehouse_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Stock already exists for this product and warehouse"
        )

    record = Inventory(**data.model_dump())
    return save_record(db, record)


@router.get("/", response_model=list[InventoryOut])
def list_inventory(
    db: Session = Depends(get_db)
):
    return db.query(Inventory).order_by(Inventory.id).all()


@router.get("/{inventory_id}", response_model=InventoryOut)
def get_inventory(
    inventory_id: int,
    db: Session = Depends(get_db)
):
    return get_record(db, Inventory, inventory_id)


@router.patch("/{inventory_id}", response_model=InventoryOut)
def update_inventory(
    inventory_id: int,
    data: InventoryUpdate,
    db: Session = Depends(get_db)
):
    record = get_record(db, Inventory, inventory_id)
    record.quantity = data.quantity
    return save_record(db, record)