from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import uvicorn

from . import models, schemas, crud, auth
from .database import SessionLocal, engine

# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="NexuStock", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Auth routes 
@app.post("/login")
def login(form_data: schemas.LoginRequest, db: Session = Depends(get_db)):
    print(f"📨 Solicitud login recibida - Usuario: {form_data.username}")  # Debug
    
    user = auth.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        print(f"🚫 Autenticación fallida para: {form_data.username}")
        raise HTTPException(status_code=400, detail="Credenciales incorrectas")
    
    access_token = auth.create_access_token(data={"sub": user.username})
    print(f"✅ Login exitoso - Usuario: {user.username}, Token generado")
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me")
def read_users_me(current_user: schemas.User = Depends(auth.get_current_user)):
    return current_user

# Categories routes
@app.post("/categories/", response_model=schemas.Category)
def create_category(category: schemas.CategoryCreate, db: Session = Depends(get_db), 
                   current_user: schemas.User = Depends(auth.get_current_user)):
    return crud.create_category(db=db, category=category)

@app.get("/categories/", response_model=List[schemas.Category])
def read_categories(skip: int = 0, limit: int = 100, db: Session = Depends(get_db),
                   current_user: schemas.User = Depends(auth.get_current_user)):
    categories = crud.get_categories(db, skip=skip, limit=limit)
    return categories

@app.put("/categories/{category_id}", response_model=schemas.Category)
def update_category(category_id: int, category: schemas.CategoryUpdate, db: Session = Depends(get_db),
                   current_user: schemas.User = Depends(auth.get_current_user)):
    db_category = crud.get_category(db, category_id=category_id)
    if db_category is None:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    return crud.update_category(db=db, category_id=category_id, category=category)

@app.delete("/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db),
                   current_user: schemas.User = Depends(auth.get_current_user)):
    db_category = crud.get_category(db, category_id=category_id)
    if db_category is None:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    crud.delete_category(db=db, category_id=category_id)
    return {"message": "Categoría eliminada exitosamente"}

# Products routes
@app.post("/products/", response_model=schemas.Product)
def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db),
                  current_user: schemas.User = Depends(auth.get_current_user)):
    return crud.create_product(db=db, product=product)

@app.get("/products/", response_model=List[schemas.Product])
def read_products(skip: int = 0, limit: int = 100, db: Session = Depends(get_db),
                 current_user: schemas.User = Depends(auth.get_current_user)):
    products = crud.get_products(db, skip=skip, limit=limit)
    return products

@app.put("/products/{product_id}", response_model=schemas.Product)
def update_product(product_id: int, product: schemas.ProductUpdate, db: Session = Depends(get_db),
                  current_user: schemas.User = Depends(auth.get_current_user)):
    db_product = crud.get_product(db, product_id=product_id)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return crud.update_product(db=db, product_id=product_id, product=product)

@app.delete("/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db),
                  current_user: schemas.User = Depends(auth.get_current_user)):
    db_product = crud.get_product(db, product_id=product_id)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    crud.delete_product(db=db, product_id=product_id)
    return {"message": "Producto eliminado exitosamente"}

# Movements routes
@app.post("/movements/", response_model=schemas.Movement)
def create_movement(movement: schemas.MovementCreate, db: Session = Depends(get_db),
                   current_user: schemas.User = Depends(auth.get_current_user)):
    return crud.create_movement(db=db, movement=movement)

@app.get("/movements/", response_model=List[schemas.Movement])
def read_movements(skip: int = 0, limit: int = 100, db: Session = Depends(get_db),
                  current_user: schemas.User = Depends(auth.get_current_user)):
    movements = crud.get_movements(db, skip=skip, limit=limit)
    return movements

# Suppliers routes
@app.post("/suppliers/", response_model=schemas.Supplier)
def create_supplier(supplier: schemas.SupplierCreate, db: Session = Depends(get_db),
                   current_user: schemas.User = Depends(auth.get_current_user)):
    return crud.create_supplier(db=db, supplier=supplier)

@app.get("/suppliers/", response_model=List[schemas.Supplier])
def read_suppliers(skip: int = 0, limit: int = 100, db: Session = Depends(get_db),
                  current_user: schemas.User = Depends(auth.get_current_user)):
    suppliers = crud.get_suppliers(db, skip=skip, limit=limit)
    return suppliers

@app.put("/suppliers/{supplier_id}", response_model=schemas.Supplier)
def update_supplier(supplier_id: int, supplier: schemas.SupplierUpdate, db: Session = Depends(get_db),
                   current_user: schemas.User = Depends(auth.get_current_user)):
    db_supplier = crud.get_supplier(db, supplier_id=supplier_id)
    if db_supplier is None:
        raise HTTPException(status_code=404, detail="Proveedor no encontrado")
    return crud.update_supplier(db=db, supplier_id=supplier_id, supplier=supplier)

@app.delete("/suppliers/{supplier_id}")
def delete_supplier(supplier_id: int, db: Session = Depends(get_db),
                   current_user: schemas.User = Depends(auth.get_current_user)):
    db_supplier = crud.get_supplier(db, supplier_id=supplier_id)
    if db_supplier is None:
        raise HTTPException(status_code=404, detail="Proveedor no encontrado")
    crud.delete_supplier(db=db, supplier_id=supplier_id)
    return {"message": "Proveedor eliminado exitosamente"}

# Reports routes
@app.get("/reports/inventory")
def generate_inventory_report(db: Session = Depends(get_db),
                            current_user: schemas.User = Depends(auth.get_current_user)):
    return crud.generate_inventory_report(db)

@app.get("/reports/movements")
def generate_movements_report(start_date: str, end_date: str, db: Session = Depends(get_db),
                             current_user: schemas.User = Depends(auth.get_current_user)):
    return crud.generate_movements_report(db, start_date, end_date)

# Alerts routes
@app.get("/alerts/low-stock")
def get_low_stock_alerts(db: Session = Depends(get_db),
                        current_user: schemas.User = Depends(auth.get_current_user)):
    return crud.get_low_stock_alerts(db)

# Barcode routes
@app.get("/products/{product_id}/barcode")
def generate_barcode(product_id: int, db: Session = Depends(get_db),
                    current_user: schemas.User = Depends(auth.get_current_user)):
    return crud.generate_barcode(db, product_id)

# Excel Export/Import routes
@app.get("/export/excel/{export_type}")
def export_excel(export_type: str, db: Session = Depends(get_db),
                current_user: schemas.User = Depends(auth.get_current_user)):
    valid_types = ["products", "categories", "suppliers", "movements"]
    if export_type not in valid_types:
        raise HTTPException(status_code=400, detail="Tipo de exportación no válido")
    
    return crud.export_to_excel(db, export_type)

@app.post("/import/excel/{import_type}")
def import_excel(import_type: str, file: bytes, db: Session = Depends(get_db),
                current_user: schemas.User = Depends(auth.get_current_user)):
    valid_types = ["products", "categories", "suppliers"]
    if import_type not in valid_types:
        raise HTTPException(status_code=400, detail="Tipo de importación no válido")
    
    return crud.import_from_excel(db, file, import_type)

# Invoices routes
@app.post("/invoices/", response_model=schemas.Invoice)
def create_invoice(invoice: schemas.InvoiceCreate, db: Session = Depends(get_db),
                  current_user: schemas.User = Depends(auth.get_current_user)):
    return crud.create_invoice(db=db, invoice=invoice, user_id=current_user.id)

@app.get("/invoices/", response_model=List[schemas.Invoice])
def read_invoices(skip: int = 0, limit: int = 100, db: Session = Depends(get_db),
                 current_user: schemas.User = Depends(auth.get_current_user)):
    invoices = crud.get_invoices(db, skip=skip, limit=limit)
    return invoices

@app.get("/invoices/{invoice_id}", response_model=schemas.Invoice)
def read_invoice(invoice_id: int, db: Session = Depends(get_db),
                current_user: schemas.User = Depends(auth.get_current_user)):
    invoice = crud.get_invoice(db, invoice_id=invoice_id)
    if invoice is None:
        raise HTTPException(status_code=404, detail="Factura no encontrada")
    return invoice

@app.get("/invoices/{invoice_id}/pdf")
def generate_invoice_pdf(invoice_id: int, db: Session = Depends(get_db),
                        current_user: schemas.User = Depends(auth.get_current_user)):
    result = crud.generate_invoice_pdf(db, invoice_id)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)