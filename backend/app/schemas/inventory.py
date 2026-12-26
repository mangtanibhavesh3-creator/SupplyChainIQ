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