from sqlalchemy import (
    Column, Integer, String, Numeric,
    DateTime, ForeignKey
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)

    customer_id = Column(
        Integer, ForeignKey("customers.id"), nullable=False
    )

    order_date = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    status = Column(String(50), default="Pending")
    total_amount = Column(Numeric(12, 2), default=0)

    customer = relationship("Customer", back_populates="orders")
    items = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan"
    )