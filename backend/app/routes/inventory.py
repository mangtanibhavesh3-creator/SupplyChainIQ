
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta, timezone
from math import ceil
from sqlalchemy import func

from pathlib import Path
import sys
from fastapi import Query

PROJECT_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(PROJECT_ROOT))

from ml.forecasting import predict_demand
from app.schemas.inventory import AIReorderRecommendation

from app.database.session import get_db
from app.models.inventory import Inventory
from app.models.product import Product
from app.models.warehouse import Warehouse
from app.models.order import Order
from app.models.order_item import OrderItem
from app.schemas.inventory import (
    InventoryCreate,
    InventoryUpdate,
    InventoryOut,
    InventoryAlert,
    ReorderRecommendation
)
from app.routes.common import get_record, save_record
from app.routes.auth import get_current_user
from app.services.permissions import require_roles

router = APIRouter(prefix="/inventory", tags=["Inventory"])


@router.post("/", response_model=InventoryOut, status_code=201)
def create_inventory(
    data: InventoryCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "inventory_manager"))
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
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    return db.query(Inventory).order_by(Inventory.id).all()


@router.get("/alerts", response_model=list[InventoryAlert])
def get_inventory_alerts(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    stock_total = func.coalesce(
        func.sum(Inventory.quantity), 0
    )

    reorder_level = func.coalesce(
        Product.reorder_level, 10
    )

    results = (
        db.query(
            Product.id.label("product_id"),
            Product.sku.label("sku"),
            Product.name.label("product_name"),
            Product.category.label("category"),
            stock_total.label("total_quantity"),
            reorder_level.label("reorder_level")
        )
        .outerjoin(
            Inventory,
            Product.id == Inventory.product_id
        )
        .filter(Product.is_active.is_(True))
        .group_by(
            Product.id,
            Product.sku,
            Product.name,
            Product.category,
            Product.reorder_level
        )
        .having(stock_total <= reorder_level)
        .order_by(Product.id)
        .all()
    )

    alerts = []

    for item in results:
        quantity = int(item.total_quantity)
        level = int(item.reorder_level)

        alerts.append({
            "product_id": item.product_id,
            "sku": item.sku,
            "product_name": item.product_name,
            "category": item.category,
            "total_quantity": quantity,
            "reorder_level": level,
            "shortage_quantity": max(level - quantity, 0),
            "status": (
                "out_of_stock"
                if quantity == 0
                else "low_stock"
            )
        })

    return alerts


@router.get(
    "/recommendations",
    response_model=list[ReorderRecommendation]
)
def get_reorder_recommendations(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    # Consider the last 30 days of sales
    today = datetime.now(timezone.utc)
    start_date = today - timedelta(days=30)

    # Only count confirmed, shipped and delivered orders
    valid_statuses = ["Confirmed", "Shipped", "Delivered"]

    # Get sales quantity for every product
    sales_data = (
        db.query(
            OrderItem.product_id,
            func.coalesce(
                func.sum(OrderItem.quantity), 0
            ).label("total_sold")
        )
        .join(Order, Order.id == OrderItem.order_id)
        .filter(
            Order.order_date >= start_date,
            Order.order_date <= today,
            Order.status.in_(valid_statuses)
        )
        .group_by(OrderItem.product_id)
        .all()
    )

    sales_lookup = {
        row.product_id: int(row.total_sold)
        for row in sales_data
    }

    # Get all active products and their suppliers
    products = (
        db.query(Product)
        .filter(Product.is_active.is_(True))
        .order_by(Product.id)
        .all()
    )

    recommendations = []

    for product in products:

        # Calculate stock across all warehouses
        current_stock = (
            db.query(
                func.coalesce(func.sum(Inventory.quantity), 0)
            )
            .filter(Inventory.product_id == product.id)
            .scalar()
        )

        current_stock = int(current_stock or 0)

        # Get sales history
        total_sold = sales_lookup.get(product.id, 0)

        average_daily_demand = total_sold / 30

        # Get supplier delivery time
        lead_time = (
            product.supplier.lead_time_days
            if product.supplier
            else 7
        )

        reorder_level = product.reorder_level or 10

        # Calculate reorder point
        reorder_point = (
            ceil(average_daily_demand * lead_time)
            + reorder_level
        )

        # Calculate recommended order quantity
        recommended_quantity = max(
            reorder_point - current_stock,
            0
        )

        if recommended_quantity > 0:
            status = "reorder_required"
        else:
            status = "stock_sufficient"

        recommendations.append({
            "product_id": product.id,
            "sku": product.sku,
            "product_name": product.name,
            "category": product.category,
            "current_stock": current_stock,
            "sales_last_30_days": total_sold,
            "average_daily_demand": round(
                average_daily_demand, 2
            ),
            "supplier_lead_time_days": lead_time,
            "reorder_level": reorder_level,
            "reorder_point": reorder_point,
            "recommended_order_quantity": recommended_quantity,
            "status": status
        })

    return recommendations

@router.get(
    "/recommendations/ai",
    response_model=list[AIReorderRecommendation]
)
def get_ai_reorder_recommendations(
    forecast_month: str = Query(..., pattern=r"^\d{4}-\d{2}$"),
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    today = datetime.now(timezone.utc)
    start_date = today - timedelta(days=30)

    sales_data = (
        db.query(
            OrderItem.product_id,
            func.coalesce(func.sum(OrderItem.quantity), 0).label("total_sold")
        )
        .join(Order, Order.id == OrderItem.order_id)
        .filter(
            Order.order_date >= start_date,
            Order.order_date <= today,
            Order.status.in_(["Confirmed", "Shipped", "Delivered"])
        )
        .group_by(OrderItem.product_id)
        .all()
    )

    sales_lookup = {
        row.product_id: int(row.total_sold)
        for row in sales_data
    }

    products = (
        db.query(Product)
        .filter(Product.is_active.is_(True))
        .order_by(Product.id)
        .all()
    )

    recommendations = []

    for product in products:
        previous_month_sales = sales_lookup.get(product.id, 0)

        try:
            predicted_demand = predict_demand(
                product.id,
                previous_month_sales,
                forecast_month
            )
        except ValueError:
            # Skip products without a trained ML model.
            continue

        current_stock = db.query(
            func.coalesce(func.sum(Inventory.quantity), 0)
        ).filter(
            Inventory.product_id == product.id
        ).scalar()

        current_stock = int(current_stock or 0)

        lead_time = (
            product.supplier.lead_time_days
            if product.supplier else 7
        )

        reorder_level = product.reorder_level or 10

        average_daily_demand = predicted_demand / 30

        reorder_point = (
            ceil(average_daily_demand * lead_time)
            + reorder_level
        )

        recommended_quantity = max(
            reorder_point - current_stock,
            0
        )

        recommendations.append({
            "product_id": product.id,
            "sku": product.sku,
            "product_name": product.name,
            "current_stock": current_stock,
            "sales_last_30_days": previous_month_sales,
            "predicted_monthly_demand": predicted_demand,
            "supplier_lead_time_days": lead_time,
            "reorder_level": reorder_level,
            "reorder_point": reorder_point,
            "recommended_order_quantity": recommended_quantity,
            "status": (
                "reorder_required"
                if recommended_quantity > 0
                else "stock_sufficient"
            )
        })

    return recommendations

@router.get("/{inventory_id}", response_model=InventoryOut)
def get_inventory(
    inventory_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    return get_record(db, Inventory, inventory_id)


@router.patch("/{inventory_id}", response_model=InventoryOut)
def update_inventory(
    inventory_id: int,
    data: InventoryUpdate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "inventory_manager"))
):
    record = get_record(db, Inventory, inventory_id)
    record.quantity = data.quantity
    return save_record(db, record)
