from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import datetime


class WarehouseCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    location: str = Field(min_length=2, max_length=200)
    address: Optional[str] = None
    capacity: int = Field(default=0, ge=0)


class WarehouseOut(BaseModel):
    id: int
    name: str
    location: str
    address: Optional[str]
    capacity: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)