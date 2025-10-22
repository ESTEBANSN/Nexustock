import pandas as pd
from sqlalchemy.orm import Session
from . import models

def export_to_excel(db: Session, table_name: str):
    if table_name == "products":
        data = db.query(models.Product).all()
        df_data = []
        for item in data:
            df_data.append({
                'ID': item.id,
                'Nombre': item.name,
                'Descripción': item.description,
                'SKU': item.sku,
                'Categoría': item.category.name,
                'Proveedor': item.supplier.name,
                'Stock Actual': item.current_stock,
                'Stock Mínimo': item.min_stock,
                'Stock Máximo': item.max_stock,
                'Precio Costo': item.cost_price,
                'Precio Venta': item.selling_price
            })
        df = pd.DataFrame(df_data)
    
    # Similar implementations for other tables...
    
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df.to_excel(writer, sheet_name=table_name.capitalize(), index=False)
    output.seek(0)
    
    return output

def import_from_excel(db: Session, file_content: bytes, table_name: str):
    df = pd.read_excel(file_content)
    
    if table_name == "products":
        for _, row in df.iterrows():
            product = models.Product(
                name=row['Nombre'],
                description=row['Descripción'],
                sku=row['SKU'],
                category_id=row['Categoría_ID'],  # Assuming ID is provided
                supplier_id=row['Proveedor_ID'],  # Assuming ID is provided
                current_stock=row['Stock Actual'],
                min_stock=row['Stock Mínimo'],
                max_stock=row['Stock Máximo'],
                cost_price=row['Precio Costo'],
                selling_price=row['Precio Venta']
            )
            db.add(product)
        db.commit()
    
    # Similar implementations for other tables...