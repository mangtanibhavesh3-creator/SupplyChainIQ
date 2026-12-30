from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime


class InventoryCreate(BaseModel):
    product_id: int = Field(gt=0)
    warehouse_id: int = Field(gt=0)
    quantity: int = Field(default=0, ge=0)


class InventoryUpdate(BaseModel):
    quantity: int = Field(ge=0)


class InventoryOut(BaseModel):
    id: int
    product_id: int
    warehouse_id: int
    quantity: int
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class InventoryAlert(BaseModel):
    product_id: int
    sku: str
    product_name: str
    category: str
    total_quantity: int
    reorder_level: int
    shortage_quantity: int
    status: str


class ReorderRecommendation(BaseModel):
    product_id: int
    sku: str
    product_name: str
    category: str
    current_stock: int
    sales_last_30_days: int
    average_daily_demand: float
    supplier_lead_time_days: int
    reorder_level: int
    reorder_point: int
    recommended_order_quantity: int
    status: str


class AIReorderRecommendation(BaseModel):
    product_id: int
    sku: str
    product_name: str
    current_stock: int
    sales_last_30_days: int
    predicted_monthly_demand: int
    supplier_lead_time_days: int
    reorder_level: int
    reorder_point: int
    recommended_order_quantity: int
    status: str