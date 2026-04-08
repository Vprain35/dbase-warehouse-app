from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from sqlmodel import SQLModel, Session, create_engine, select
from ai_models import Inventory

# Database engine
engine = create_engine("sqlite:///sports_warehouse.db", echo=True)

# Create tables
SQLModel.metadata.create_all(engine)

app = FastAPI()

# GET all inventory
@app.get("/inventory")
def get_inventory():
    with Session(engine) as session:
        items = session.exec(select(Inventory)).all()
        return items  # SQLModel models are JSON serializable

# CREATE an inventory item
@app.post("/inventory")
def create_item(item: Inventory):
    with Session(engine) as session:
        session.add(item)
        session.commit()
        session.refresh(item)
        return item

# DELETE an inventory item
@app.delete("/inventory/{item_id}")
def delete_item(item_id: int):
    with Session(engine) as session:
        item = session.get(Inventory, item_id)
        if not item:
            raise HTTPException(status_code=404, detail=f"Item with id {item_id} not found")
        session.delete(item)
        session.commit()
        return {"message": f"Item with id {item_id} deleted successfully"}

# Serve frontend
app.mount("/", StaticFiles(directory="static", html=True), name="static")