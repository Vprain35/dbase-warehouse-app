from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import date

class Inventory(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    category: str
    quantity: int = 0
    price: float
    supplier: Optional[str] = None
    last_restocked: Optional[date] = None
    location: Optional[str] = None