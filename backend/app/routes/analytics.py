
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta, timezone
from sqlalchemy import extract

from app.database.session import get_db
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.product import Product
from app.models.inventory import Inventory
from app.models.supplier import Supplier
from app.services.permissions import require_roles

router = APIRouter(prefix="/analytics", tags=["Analytics"])

VALID_STATUSES = ["Confirmed", "Shipped", "Delivered"]

@router.get("/overview")
def analytics_overview(
    db: Session = Depends(get_db),
    user=Depends(require_roles(
        "admin", "inventory_manager", "sales_manager"
    ))
):
    total_products = (
        db.query(func.count(Product.id))
        .filter(Product.is_active.is_(True))
        .scalar_subquery()
    )

    total_orders = (
        db.query(func.count(Order.id))
        .filter(Order.status.in_(VALID_STATUSES))
        .scalar_subquery()
    )

    revenue = (
        db.query(
            func.coalesce(
                func.sum(OrderItem.quantity * OrderItem.unit_price),
                0
            )
        )
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.status.in_(VALID_STATUSES))
        .scalar_subquery()
    )

    total_stock = (
        db.query(
            func.coalesce(func.sum(Inventory.quantity), 0)
        )
        .scalar_subquery()
    )

    total_suppliers = (
        db.query(func.count(Supplier.id))
        .scalar_subquery()
    )

    result = db.query(
        total_products.label("total_products"),
        total_orders.label("total_orders"),
        revenue.label("total_revenue"),
        total_stock.label("total_stock_units"),
        total_suppliers.label("total_suppliers")
    ).one()

    return {
        "total_products": int(result.total_products),
        "total_orders": int(result.total_orders),
        "total_revenue": float(result.total_revenue),
        "total_stock_units": int(result.total_stock_units),
        "total_suppliers": int(result.total_suppliers)
    }


@router.get("/top-products")
def top_products(
    db: Session = Depends(get_db),
    user=Depends(require_roles(
        "admin", "inventory_manager", "sales_manager"
    ))
):
    results = (
        db.query(
            Product.id,
            Product.sku,
            Product.name,
            func.sum(OrderItem.quantity).label("units_sold"),
            func.sum(
                OrderItem.quantity * OrderItem.unit_price
            ).label("revenue")
        )
        .join(OrderItem, Product.id == OrderItem.product_id)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.status.in_(VALID_STATUSES))
        .group_by(Product.id, Product.sku, Product.name)
        .order_by(func.sum(OrderItem.quantity).desc())
        .limit(10)
        .all()
    )

    return [
        {
            "product_id": row.id,
            "sku": row.sku,
            "product_name": row.name,
            "units_sold": int(row.units_sold),
            "revenue": float(row.revenue)
        }
        for row in results
    ]


@router.get("/inventory")
def inventory_analytics(
    db: Session = Depends(get_db),
    user=Depends(require_roles(
        "admin", "inventory_manager", "sales_manager"
    ))
):
    stock = (
        db.query(
            Product.id,
            Product.sku,
            Product.name,
            func.coalesce(func.sum(Inventory.quantity), 0).label("stock")
        )
        .outerjoin(Inventory, Product.id == Inventory.product_id)
        .filter(Product.is_active.is_(True))
        .group_by(Product.id, Product.sku, Product.name)
        .order_by(Product.id)
        .all()
    )

    return [
        {
            "product_id": row.id,
            "sku": row.sku,
            "product_name": row.name,
            "current_stock": int(row.stock)
        }
        for row in stock
    ]


@router.get("/suppliers")
def supplier_analytics(
    db: Session = Depends(get_db),
    user=Depends(require_roles(
        "admin", "inventory_manager", "sales_manager"
    ))
):
    suppliers = db.query(Supplier).order_by(Supplier.id).all()

    results = []

    for supplier in suppliers:
        product_count = db.query(Product).filter(
            Product.supplier_id == supplier.id,
            Product.is_active.is_(True)
        ).count()

        results.append({
            "supplier_id": supplier.id,
            "supplier_name": supplier.name,
            "lead_time_days": supplier.lead_time_days,
            "active_products": product_count
        })

    return results

@router.get("/sales")
def sales_analytics(
    months: int = 6,
    db: Session = Depends(get_db),
    user=Depends(require_roles(
        "admin", "inventory_manager", "sales_manager"
    ))
):
    if months < 1 or months > 24:
        from fastapi import HTTPException
        raise HTTPException(
            status_code=400,
            detail="Months must be between 1 and 24"
        )

    today = datetime.now(timezone.utc)
    start_date = today.replace(
        day=1, hour=0, minute=0, second=0, microsecond=0
    )

    for _ in range(months - 1):
        start_date = start_date.replace(day=1) - timedelta(days=1)
        start_date = start_date.replace(day=1)

    results = (
        db.query(
            extract("year", Order.order_date).label("year"),
            extract("month", Order.order_date).label("month"),
            func.sum(
                OrderItem.quantity
            ).label("units_sold"),
            func.sum(
                OrderItem.quantity * OrderItem.unit_price
            ).label("revenue")
        )
        .join(OrderItem, Order.id == OrderItem.order_id)
        .filter(
            Order.status.in_(VALID_STATUSES),
            Order.order_date >= start_date,
            Order.order_date <= today
        )
        .group_by(
            extract("year", Order.order_date),
            extract("month", Order.order_date)
        )
        .order_by(
            extract("year", Order.order_date),
            extract("month", Order.order_date)
        )
        .all()
    )

    return [
        {
            "year": int(row.year),
            "month": int(row.month),
            "units_sold": int(row.units_sold),
            "revenue": float(row.revenue)
        }
        for row in results
    ]