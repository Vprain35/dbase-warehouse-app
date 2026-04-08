from sqlalchemy import create_engine, Column, Integer, String, Float, Date
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    price = Column(Float, nullable=False)
    supplier = Column(String)
    last_restocked = Column(Date)
    location = Column(String)

from pydantic import BaseModel
from typing import Optional
from datetime import date

class InventoryCreate(BaseModel):
    name: str
    category: str
    quantity: int
    price: float
    supplier: Optional[str] = None
    last_restocked: Optional[date] = None
    location: Optional[str] = None


# SQLite engine
engine = create_engine("sqlite:///sports_warehouse.db")