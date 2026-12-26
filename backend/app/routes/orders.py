from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload

from app.database.session import get_db
from app.models.customer import Customer
from app.models.product import Product
from app.models.order import Order
from app.models.order_item import OrderItem
from app.schemas.order import OrderCreate, OrderOut
from app.routes.common import get_record, save_record

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("/", response_model=OrderOut, status_code=201)
def create_order(
    data: OrderCreate,
    db: Session = Depends(get_db)
):
    get_record(db, Customer, data.customer_id)

    order = Order(
        customer_id=data.customer_id,
        status="Pending",
        total_amount=Decimal("0.00")
    )

    total = Decimal("0.00")
    seen = set()

    for item in data.items:
        if item.product_id in seen:
            raise HTTPException(
                status_code=422,
                detail="Duplicate product in order"
            )
        seen.add(item.product_id)

        product = get_record(db, Product, item.product_id)

        if not product.is_active:
            raise HTTPException(
                status_code=400,
                detail="Product is inactive"
            )

        price = product.unit_price
        order.items.append(
            OrderItem(
                product_id=product.id,
                quantity=item.quantity,
                unit_price=price
            )
        )
        total += price * item.quantity

    order.total_amount = total
    return save_record(db, order)


@router.get("/", response_model=list[OrderOut])
def list_orders(
    db: Session = Depends(get_db)
):
    return (
        db.query(Order)
        .options(selectinload(Order.items))
        .order_by(Order.id.desc())
        .all()
    )


@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: int,
    db: Session = Depends(get_db)
):
    return get_record(db, Order, order_id)