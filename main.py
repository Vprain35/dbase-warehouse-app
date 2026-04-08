from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI, HTTPException
from sqlmodel import Session, select
from models import engine, Inventory, InventoryCreate

app = FastAPI()

@app.get("/inventory")
def get_inventory():
    with Session(engine) as session:
        return session.exec(select(Inventory)).all()#makes it the list of dictionaries    

@app.delete("/inventory/{id}")
def delete_item(id: int):
    with Session(engine) as session:
        # Look for the item
        item = session.get(Inventory, id)
        
        if not item:
            raise HTTPException(status_code=404, detail=f"Item with id {id} not found")
        
        # Delete the item
        session.delete(item)
        session.commit()
        
        #return {"message": f"Item with id {id} has been deleted"}

@app.post("/inventory")
def create_item(item: InventoryCreate):
    with Session(engine) as session:
        new_item = Inventory(
            name=item.name,
            category=item.category,
            quantity=item.quantity,
            price=item.price,
            supplier=item.supplier,
            last_restocked=item.last_restocked,
            location=item.location
        )
        session.add(new_item)
        session.commit()
        session.refresh(new_item)
        return new_item


@app.put("/inventory/{id}")
def modify_item(id: int, item_data: InventoryCreate):
    with Session(engine) as session:
        # 1. Find the existing item
        item = session.get(Inventory, id)
        if not item:
            raise HTTPException(status_code=404, detail=f"Item with id {id} not found")
        
        # 2. Update fields
        item.name = item_data.name
        item.category = item_data.category
        item.quantity = item_data.quantity
        item.price = item_data.price
        item.supplier = item_data.supplier
        item.last_restocked = item_data.last_restocked
        item.location = item_data.location

        # 3. Commit changes
        session.commit()
        session.refresh(item)

        # 4. Return updated item as JSON
        return {
            "id": item.id,
            "name": item.name,
            "category": item.category,
            "quantity": item.quantity,
            "price": item.price,
            "supplier": item.supplier,
            "last_restocked": item.last_restocked.isoformat() if item.last_restocked else None,
            "location": item.location
        }

app.mount("/", StaticFiles(directory="static", html=True), name="static")