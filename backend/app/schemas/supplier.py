from pydantic import BaseModel, ConfigDict, EmailStr, Field
from typing import Optional
from datetime import datetime


class SupplierCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    contact_person: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(default=None, max_length=20)
    address: Optional[str] = None


class SupplierOut(BaseModel):
    id: int
    name: str
    contact_person: Optional[str]
    email: Optional[EmailStr]
    phone: Optional[str]
    address: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)