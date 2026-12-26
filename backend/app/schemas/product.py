from pydantic import BaseModel, ConfigDict, Field
from decimal import Decimal
from datetime import datetime
from typing import Optional


class ProductCreate(BaseModel):
    supplier_id: Optional[int] = None
    sku: str = Field(min_length=2, max_length=50)
    name: str = Field(min_length=2, max_length=150)
    description: Optional[str] = None
    category: str = Field(min_length=2, max_length=100)
    unit_price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    reorder_level: int = Field(default=10, ge=0)


class ProductUpdate(BaseModel):
    supplier_id: Optional[int] = None
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    unit_price: Optional[Decimal] = Field(
        default=None, gt=0, max_digits=10, decimal_places=2
    )
    reorder_level: Optional[int] = Field(default=None, ge=0)
    is_active: Optional[bool] = None


class ProductOut(BaseModel):
    id: int
    supplier_id: Optional[int]
    sku: str
    name: str
    description: Optional[str]
    category: str
    unit_price: Decimal
    reorder_level: int
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)