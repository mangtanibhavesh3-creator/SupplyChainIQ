from sqlalchemy import (
    Column, Integer, ForeignKey, DateTime, UniqueConstraint
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)

    product_id = Column(
        Integer, ForeignKey("products.id"), nullable=False
    )

    warehouse_id = Column(
        Integer, ForeignKey("warehouses.id"), nullable=False
    )

    quantity = Column(Integer, default=0, nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    product = relationship("Product", back_populates="inventory_items")
    warehouse = relationship("Warehouse", back_populates="inventory_items")

    __table_args__ = (
        UniqueConstraint(
            "product_id",
            "warehouse_id",
            name="unique_product_warehouse"
        ),
    )