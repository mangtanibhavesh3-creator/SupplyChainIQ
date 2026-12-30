
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    contact_person = Column(String(100))
    email = Column(String(150), unique=True)
    phone = Column(String(20))
    address = Column(Text)

    lead_time_days = Column(
        Integer,
        nullable=False,
        default=7,
        server_default="7"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    products = relationship("Product", back_populates="supplier")
