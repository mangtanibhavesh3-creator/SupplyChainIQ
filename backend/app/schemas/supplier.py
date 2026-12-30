
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from typing import Optional
from datetime import datetime


class SupplierCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    contact_person: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(default=None, max_length=20)
    address: Optional[str] = None
    lead_time_days: int = Field(default=7, ge=1, le=365)


class SupplierOut(BaseModel):
    id: int
    name: str
    contact_person: Optional[str]
    email: Optional[EmailStr]
    phone: Optional[str]
    address: Optional[str]
    lead_time_days: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
