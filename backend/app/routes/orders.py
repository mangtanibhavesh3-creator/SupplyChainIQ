from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload

from app.database.session import get_db
from app.models.customer import Customer
from app.models.product import Product
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.inventory import Inventory
from app.schemas.order import OrderCreate, OrderOut
from app.routes.common import get_record
from app.routes.auth import get_current_user
from app.services.permissions import require_roles

router = APIRouter(prefix="/orders", tags=["Orders"])


# Create a pending order
@router.post("/", response_model=OrderOut, status_code=201)
def create_order(
    data: OrderCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "inventory_manager", "sales_manager"))
):
    get_record(db, Customer, data.customer_id)

    if not data.items:
        raise HTTPException(status_code=422, detail="Order must contain items")

    order = Order(
        customer_id=data.customer_id,
        status="Pending",
        total_amount=Decimal("0.00")
    )

    total = Decimal("0.00")
    seen = set()

    try:
        for item in data.items:
            if item.product_id in seen:
                raise HTTPException(
                    status_code=422,
                    detail="Duplicate product in order"
                )

            if item.quantity <= 0:
                raise HTTPException(
                    status_code=422,
                    detail="Quantity must be greater than zero"
                )

            seen.add(item.product_id)

            product = get_record(db, Product, item.product_id)

            if not product.is_active:
                raise HTTPException(
                    status_code=400,
                    detail=f"Product {product.name} is inactive"
                )

            order.items.append(
                OrderItem(
                    product_id=product.id,
                    quantity=item.quantity,
                    unit_price=product.unit_price
                )
            )

            total += product.unit_price * item.quantity

        order.total_amount = total

        db.add(order)
        db.commit()
        db.refresh(order)

        return (
            db.query(Order)
            .options(selectinload(Order.items))
            .filter(Order.id == order.id)
            .first()
        )

    except Exception:
        db.rollback()
        raise


# Confirm an order and deduct stock
@router.post("/{order_id}/confirm", response_model=OrderOut)
def confirm_order(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "inventory_manager"))
):
    try:
        order = (
            db.query(Order)
            .options(selectinload(Order.items))
            .filter(Order.id == order_id)
            .with_for_update()
            .first()
        )

        if order is None:
            raise HTTPException(status_code=404, detail="Order not found")

        if order.status != "Pending":
            raise HTTPException(
                status_code=400,
                detail=f"Only pending orders can be confirmed. Current status: {order.status}"
            )

        product_ids = [item.product_id for item in order.items]

        # Lock the relevant stock records to prevent concurrent deductions.
        stock_records = (
            db.query(Inventory)
            .filter(Inventory.product_id.in_(product_ids))
            .order_by(Inventory.id)
            .with_for_update()
            .all()
        )

        stock_by_product = {}

        for stock in stock_records:
            stock_by_product.setdefault(stock.product_id, []).append(stock)

        # First validate availability for every product.
        for item in order.items:
            available = sum(
                stock.quantity
                for stock in stock_by_product.get(item.product_id, [])
            )

            if available < item.quantity:
                product = db.get(Product, item.product_id)

                raise HTTPException(
                    status_code=409,
                    detail=(
                        f"Insufficient stock for {product.name}. "
                        f"Available: {available}, Required: {item.quantity}"
                    )
                )

        # Deduct stock across warehouses, in inventory ID order.
        for item in order.items:
            remaining = item.quantity

            for stock in stock_by_product[item.product_id]:
                deduction = min(stock.quantity, remaining)
                stock.quantity -= deduction
                remaining -= deduction

                if remaining == 0:
                    break

        order.status = "Confirmed"

        db.commit()
        db.refresh(order)

        return (
            db.query(Order)
            .options(selectinload(Order.items))
            .filter(Order.id == order.id)
            .first()
        )

    except Exception:
        db.rollback()
        raise


# List orders (authenticated users)
@router.get("/", response_model=list[OrderOut])
def list_orders(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    return (
        db.query(Order)
        .options(selectinload(Order.items))
        .order_by(Order.id.desc())
        .all()
    )


# Get a specific order
@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    order = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )

    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    return order


# Ship a confirmed order
@router.post("/{order_id}/ship", response_model=OrderOut)
def ship_order(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "inventory_manager"))
):
    try:
        order = (
            db.query(Order)
            .filter(Order.id == order_id)
            .with_for_update()
            .first()
        )

        if order is None:
            raise HTTPException(status_code=404, detail="Order not found")

        if order.status != "Confirmed":
            raise HTTPException(
                status_code=400,
                detail="Only confirmed orders can be shipped"
            )

        order.status = "Shipped"
        db.commit()

        return (
            db.query(Order)
            .options(selectinload(Order.items))
            .filter(Order.id == order_id)
            .first()
        )

    except Exception:
        db.rollback()
        raise


# Mark an order as delivered
@router.post("/{order_id}/deliver", response_model=OrderOut)
def deliver_order(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "sales_manager"))
):
    try:
        order = (
            db.query(Order)
            .filter(Order.id == order_id)
            .with_for_update()
            .first()
        )

        if order is None:
            raise HTTPException(status_code=404, detail="Order not found")

        if order.status != "Shipped":
            raise HTTPException(
                status_code=400,
                detail="Only shipped orders can be delivered"
            )

        order.status = "Delivered"
        db.commit()

        return (
            db.query(Order)
            .options(selectinload(Order.items))
            .filter(Order.id == order_id)
            .first()
        )

    except Exception:
        db.rollback()
        raise


# Cancel a pending order
@router.post("/{order_id}/cancel", response_model=OrderOut)
def cancel_order(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "sales_manager"))
):
    try:
        order = (
            db.query(Order)
            .filter(Order.id == order_id)
            .with_for_update()
            .first()
        )

        if order is None:
            raise HTTPException(status_code=404, detail="Order not found")

        if order.status != "Pending":
            raise HTTPException(
                status_code=400,
                detail="Only pending orders can be cancelled"
            )

        order.status = "Cancelled"
        db.commit()

        return (
            db.query(Order)
            .options(selectinload(Order.items))
            .filter(Order.id == order_id)
            .first()
        )

    except Exception:
        db.rollback()
        raise