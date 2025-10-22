from sqlalchemy.orm import Session
from . import models, schemas
from datetime import datetime, date
import pandas as pd
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import Table, TableStyle
import barcode
from barcode.writer import ImageWriter
import io
import base64

# User operations
def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def create_user(db: Session, user: schemas.UserCreate):
    # TEMPORAL: Para desarrollo, usar contraseña en texto plano
    db_user = models.User(
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        hashed_password=user.password,  # TEMPORAL: sin hash
        role=user.role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# Category operations
def get_categories(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Category).offset(skip).limit(limit).all()

def get_category(db: Session, category_id: int):
    return db.query(models.Category).filter(models.Category.id == category_id).first()

def create_category(db: Session, category: schemas.CategoryCreate):
    db_category = models.Category(**category.dict())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category

def update_category(db: Session, category_id: int, category: schemas.CategoryUpdate):
    db_category = db.query(models.Category).filter(models.Category.id == category_id).first()
    if db_category:
        for key, value in category.dict().items():
            setattr(db_category, key, value)
        db.commit()
        db.refresh(db_category)
    return db_category

def delete_category(db: Session, category_id: int):
    db_category = db.query(models.Category).filter(models.Category.id == category_id).first()
    if db_category:
        db.delete(db_category)
        db.commit()
    return db_category

# Supplier operations
def get_suppliers(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Supplier).offset(skip).limit(limit).all()

def get_supplier(db: Session, supplier_id: int):
    return db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()

def create_supplier(db: Session, supplier: schemas.SupplierCreate):
    db_supplier = models.Supplier(**supplier.dict())
    db.add(db_supplier)
    db.commit()
    db.refresh(db_supplier)
    return db_supplier

def update_supplier(db: Session, supplier_id: int, supplier: schemas.SupplierUpdate):
    db_supplier = db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()
    if db_supplier:
        for key, value in supplier.dict().items():
            setattr(db_supplier, key, value)
        db.commit()
        db.refresh(db_supplier)
    return db_supplier

def delete_supplier(db: Session, supplier_id: int):
    db_supplier = db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()
    if db_supplier:
        db.delete(db_supplier)
        db.commit()
    return db_supplier

# Product operations
def get_products(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Product).offset(skip).limit(limit).all()

def get_product(db: Session, product_id: int):
    return db.query(models.Product).filter(models.Product.id == product_id).first()

def create_product(db: Session, product: schemas.ProductCreate):
    db_product = models.Product(**product.dict())
    # Generate barcode
    if not db_product.barcode:
        db_product.barcode = f"NS{db_product.sku}"
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, product_id: int, product: schemas.ProductUpdate):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if db_product:
        for key, value in product.dict().items():
            setattr(db_product, key, value)
        db.commit()
        db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: int):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if db_product:
        db.delete(db_product)
        db.commit()
    return db_product

# Movement operations
def get_movements(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Movement).offset(skip).limit(limit).all()

def create_movement(db: Session, movement: schemas.MovementCreate, user_id: int = 1):
    db_movement = models.Movement(**movement.dict(), created_by=user_id)
    
    # Update product stock
    product = db.query(models.Product).filter(models.Product.id == movement.product_id).first()
    if movement.movement_type == 'in':
        product.current_stock += movement.quantity
    else:
        product.current_stock -= movement.quantity
    
    db.add(db_movement)
    db.commit()
    db.refresh(db_movement)
    return db_movement

# Report operations
def generate_inventory_report(db: Session):
    products = db.query(models.Product).all()
    data = []
    for product in products:
        data.append({
            'ID': product.id,
            'Nombre': product.name,
            'SKU': product.sku,
            'Categoría': product.category.name,
            'Stock Actual': product.current_stock,
            'Stock Mínimo': product.min_stock,
            'Stock Máximo': product.max_stock,
            'Precio Costo': product.cost_price,
            'Precio Venta': product.selling_price
        })
    
    # Create PDF
    buffer = io.BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=letter)
    pdf.setTitle("Reporte de Inventario")
    
    # Header
    pdf.setFont("Helvetica-Bold", 16)
    pdf.drawString(100, 750, "NexuStock - Reporte de Inventario")
    pdf.setFont("Helvetica", 12)
    pdf.drawString(100, 730, f"Generado el: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
    
    # Table data
    table_data = [['ID', 'Nombre', 'SKU', 'Categoría', 'Stock', 'Mín', 'Máx', 'Costo', 'Venta']]
    for item in data:
        table_data.append([
            str(item['ID']),
            item['Nombre'],
            item['SKU'],
            item['Categoría'],
            str(item['Stock Actual']),
            str(item['Stock Mínimo']),
            str(item['Stock Máximo']),
            f"${item['Precio Costo']:.2f}",
            f"${item['Precio Venta']:.2f}"
        ])
    
    # Create table
    table = Table(table_data, colWidths=[40, 100, 80, 80, 40, 40, 40, 60, 60])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 1), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    
    # Draw table
    table.wrapOn(pdf, 0, 0)
    table.drawOn(pdf, 50, 600)
    
    pdf.save()
    buffer.seek(0)
    
    return {"pdf_data": base64.b64encode(buffer.getvalue()).decode()}

def generate_movements_report(db: Session, start_date: str, end_date: str):
    # Implementation for movements report
    pass

# Alert operations
def get_low_stock_alerts(db: Session):
    products = db.query(models.Product).filter(
        models.Product.current_stock <= models.Product.min_stock
    ).all()
    return products

# Barcode operations
def generate_barcode(db: Session, product_id: int):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        return None
    
    # Generate barcode
    barcode_class = barcode.get_barcode_class('code128')
    barcode_image = barcode_class(product.barcode, writer=ImageWriter())
    
    buffer = io.BytesIO()
    barcode_image.write(buffer)
    buffer.seek(0)
    
    return {"barcode_data": base64.b64encode(buffer.getvalue()).decode()}

# Report operations - MOVIMIENTOS COMPLETO
def generate_movements_report(db: Session, start_date: str, end_date: str):
    try:
        # Convertir fechas string a objetos datetime
        start_dt = datetime.strptime(start_date, '%Y-%m-%d')
        end_dt = datetime.strptime(end_date, '%Y-%m-%d')
        
        # Obtener movimientos en el rango de fechas
        movements = db.query(models.Movement).filter(
            models.Movement.movement_date >= start_dt,
            models.Movement.movement_date <= end_dt
        ).all()
        
        data = []
        for movement in movements:
            data.append({
                'ID': movement.id,
                'Producto': movement.product.name,
                'SKU': movement.product.sku,
                'Tipo': 'Entrada' if movement.movement_type == 'in' else 'Salida',
                'Cantidad': movement.quantity,
                'Número de Lote': movement.lot_number or '-',
                'Fecha': movement.movement_date.strftime('%Y-%m-%d %H:%M'),
                'Notas': movement.notes or '-',
                'Usuario': movement.created_by
            })
        
        # Create PDF
        buffer = io.BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=letter)
        pdf.setTitle("Reporte de Movimientos")
        
        # Header
        pdf.setFont("Helvetica-Bold", 16)
        pdf.drawString(100, 750, "NexuStock - Reporte de Movimientos")
        pdf.setFont("Helvetica", 12)
        pdf.drawString(100, 730, f"Período: {start_date} a {end_date}")
        pdf.drawString(100, 715, f"Generado el: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
        
        # Table data
        table_data = [['ID', 'Producto', 'Tipo', 'Cantidad', 'Lote', 'Fecha']]
        for item in data:
            table_data.append([
                str(item['ID']),
                item['Producto'][:20],  # Limitar longitud
                item['Tipo'],
                str(item['Cantidad']),
                item['Número de Lote'][:10],
                item['Fecha']
            ])
        
        # Create table
        table = Table(table_data, colWidths=[30, 120, 50, 50, 60, 120])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 8),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 7),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))
        
        # Draw table
        table.wrapOn(pdf, 0, 0)
        table.drawOn(pdf, 30, 600)
        
        pdf.save()
        buffer.seek(0)
        
        return {"pdf_data": base64.b64encode(buffer.getvalue()).decode()}
        
    except Exception as e:
        return {"error": f"Error generando reporte: {str(e)}"}

# Export to Excel operations
def export_to_excel(db: Session, export_type: str):
    try:
        output = io.BytesIO()
        
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            if export_type == "products":
                products = db.query(models.Product).all()
                data = []
                for product in products:
                    data.append({
                        'ID': product.id,
                        'Nombre': product.name,
                        'Descripción': product.description or '',
                        'SKU': product.sku,
                        'Categoría': product.category.name,
                        'Proveedor': product.supplier.name,
                        'Stock Actual': product.current_stock,
                        'Stock Mínimo': product.min_stock,
                        'Stock Máximo': product.max_stock,
                        'Precio Costo': product.cost_price,
                        'Precio Venta': product.selling_price,
                        'Código Barras': product.barcode or ''
                    })
                df = pd.DataFrame(data)
                df.to_excel(writer, sheet_name='Productos', index=False)
                
            elif export_type == "categories":
                categories = db.query(models.Category).all()
                data = []
                for category in categories:
                    data.append({
                        'ID': category.id,
                        'Nombre': category.name,
                        'Descripción': category.description or ''
                    })
                df = pd.DataFrame(data)
                df.to_excel(writer, sheet_name='Categorías', index=False)
                
            elif export_type == "suppliers":
                suppliers = db.query(models.Supplier).all()
                data = []
                for supplier in suppliers:
                    data.append({
                        'ID': supplier.id,
                        'Nombre': supplier.name,
                        'Persona Contacto': supplier.contact_person or '',
                        'Email': supplier.email or '',
                        'Teléfono': supplier.phone or '',
                        'Dirección': supplier.address or ''
                    })
                df = pd.DataFrame(data)
                df.to_excel(writer, sheet_name='Proveedores', index=False)
                
            elif export_type == "movements":
                movements = db.query(models.Movement).all()
                data = []
                for movement in movements:
                    data.append({
                        'ID': movement.id,
                        'Producto': movement.product.name,
                        'SKU': movement.product.sku,
                        'Tipo': 'Entrada' if movement.movement_type == 'in' else 'Salida',
                        'Cantidad': movement.quantity,
                        'Lote': movement.lot_number or '',
                        'Fecha': movement.movement_date.strftime('%Y-%m-%d %H:%M'),
                        'Notas': movement.notes or ''
                    })
                df = pd.DataFrame(data)
                df.to_excel(writer, sheet_name='Movimientos', index=False)
        
        output.seek(0)
        return {"excel_data": base64.b64encode(output.getvalue()).decode()}
        
    except Exception as e:
        return {"error": f"Error exportando a Excel: {str(e)}"}

# Import from Excel operations
def import_from_excel(db: Session, file_content: bytes, import_type: str):
    try:
        df = pd.read_excel(file_content)
        records_imported = 0
        
        if import_type == "products":
            for _, row in df.iterrows():
                # Buscar categoría por nombre
                category = db.query(models.Category).filter(
                    models.Category.name == row['Categoría']
                ).first()
                if not category:
                    continue
                
                # Buscar proveedor por nombre
                supplier = db.query(models.Supplier).filter(
                    models.Supplier.name == row['Proveedor']
                ).first()
                if not supplier:
                    continue
                
                # Verificar si el producto ya existe
                existing_product = db.query(models.Product).filter(
                    models.Product.sku == row['SKU']
                ).first()
                
                if not existing_product:
                    product = models.Product(
                        name=row['Nombre'],
                        description=row.get('Descripción', ''),
                        sku=row['SKU'],
                        category_id=category.id,
                        supplier_id=supplier.id,
                        current_stock=row['Stock Actual'],
                        min_stock=row.get('Stock Mínimo', 0),
                        max_stock=row.get('Stock Máximo', 100),
                        cost_price=row.get('Precio Costo', 0.0),
                        selling_price=row.get('Precio Venta', 0.0),
                        barcode=row.get('Código Barras', f"NS{row['SKU']}")
                    )
                    db.add(product)
                    records_imported += 1
                    
        elif import_type == "categories":
            for _, row in df.iterrows():
                existing_category = db.query(models.Category).filter(
                    models.Category.name == row['Nombre']
                ).first()
                
                if not existing_category:
                    category = models.Category(
                        name=row['Nombre'],
                        description=row.get('Descripción', '')
                    )
                    db.add(category)
                    records_imported += 1
                    
        elif import_type == "suppliers":
            for _, row in df.iterrows():
                existing_supplier = db.query(models.Supplier).filter(
                    models.Supplier.name == row['Nombre']
                ).first()
                
                if not existing_supplier:
                    supplier = models.Supplier(
                        name=row['Nombre'],
                        contact_person=row.get('Persona Contacto', ''),
                        email=row.get('Email', ''),
                        phone=row.get('Teléfono', ''),
                        address=row.get('Dirección', '')
                    )
                    db.add(supplier)
                    records_imported += 1
        
        db.commit()
        return {"message": f"Se importaron {records_imported} registros exitosamente"}
        
    except Exception as e:
        db.rollback()
        return {"error": f"Error importando desde Excel: {str(e)}"}
    
    # Invoice operations
def get_invoices(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Invoice).offset(skip).limit(limit).all()

def get_invoice(db: Session, invoice_id: int):
    return db.query(models.Invoice).filter(models.Invoice.id == invoice_id).first()

def create_invoice(db: Session, invoice: schemas.InvoiceCreate, user_id: int = 1):
    # Generar número de factura único
    from datetime import datetime
    invoice_number = f"FACT-{datetime.now().strftime('%Y%m%d')}-{db.query(models.Invoice).count() + 1:04d}"
    
    db_invoice = models.Invoice(
        invoice_number=invoice_number,
        customer_name=invoice.customer_name,
        customer_email=invoice.customer_email,
        customer_phone=invoice.customer_phone,
        customer_address=invoice.customer_address,
        subtotal=invoice.subtotal,
        tax=invoice.tax,
        total=invoice.total,
        status=invoice.status,
        due_date=invoice.due_date,
        notes=invoice.notes,
        created_by=user_id
    )
    db.add(db_invoice)
    db.commit()
    db.refresh(db_invoice)
    
    # Crear items de la factura
    for item in invoice.items:
        db_item = models.InvoiceItem(
            invoice_id=db_invoice.id,
            product_id=item.product_id,
            product_name=item.product_name,
            quantity=item.quantity,
            unit_price=item.unit_price,
            total_price=item.total_price
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(db_invoice)
    return db_invoice

def generate_invoice_pdf(db: Session, invoice_id: int):
    try:
        invoice = db.query(models.Invoice).filter(models.Invoice.id == invoice_id).first()
        if not invoice:
            return {"error": "Factura no encontrada"}
        
        # Create PDF
        buffer = io.BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=letter)
        pdf.setTitle(f"Factura {invoice.invoice_number}")
        
        # Colors
        primary_color = colors.HexColor("#2563eb")
        secondary_color = colors.HexColor("#6b7280")
        
        # Header
        pdf.setFillColor(primary_color)
        pdf.rect(0, 750, 612, 60, fill=True, stroke=False)
        
        pdf.setFillColor(colors.white)
        pdf.setFont("Helvetica-Bold", 20)
        pdf.drawString(50, 770, "NEXUSTOCK")
        
        pdf.setFont("Helvetica", 12)
        pdf.drawString(50, 750, "Sistema de Gestión de Inventario")
        
        # Invoice Info
        pdf.setFillColor(colors.black)
        pdf.setFont("Helvetica-Bold", 16)
        pdf.drawString(400, 770, f"FACTURA #{invoice.invoice_number}")
        
        pdf.setFont("Helvetica", 10)
        pdf.drawString(400, 755, f"Fecha: {invoice.issue_date.strftime('%d/%m/%Y')}")
        pdf.drawString(400, 740, f"Estado: {invoice.status.upper()}")
        
        # Company Info
        pdf.setFont("Helvetica-Bold", 12)
        pdf.drawString(50, 700, "EMITIDO POR:")
        pdf.setFont("Helvetica", 10)
        pdf.drawString(50, 685, "NexuStock Company")
        pdf.drawString(50, 670, "Calle Principal 123")
        pdf.drawString(50, 655, "Ciudad, País")
        pdf.drawString(50, 640, "Tel: +123 456 7890")
        pdf.drawString(50, 625, "Email: info@nexustock.com")
        
        # Customer Info
        pdf.setFont("Helvetica-Bold", 12)
        pdf.drawString(300, 700, "CLIENTE:")
        pdf.setFont("Helvetica", 10)
        pdf.drawString(300, 685, invoice.customer_name)
        if invoice.customer_address:
            pdf.drawString(300, 670, invoice.customer_address)
        if invoice.customer_phone:
            pdf.drawString(300, 655, f"Tel: {invoice.customer_phone}")
        if invoice.customer_email:
            pdf.drawString(300, 640, f"Email: {invoice.customer_email}")
        
        # Items Table Header
        pdf.setFillColor(primary_color)
        pdf.rect(50, 580, 512, 20, fill=True, stroke=False)
        
        pdf.setFillColor(colors.white)
        pdf.setFont("Helvetica-Bold", 10)
        pdf.drawString(60, 590, "PRODUCTO")
        pdf.drawString(300, 590, "CANTIDAD")
        pdf.drawString(380, 590, "PRECIO UNIT.")
        pdf.drawString(480, 590, "TOTAL")
        
        # Items
        pdf.setFillColor(colors.black)
        pdf.setFont("Helvetica", 9)
        y_position = 560
        
        for i, item in enumerate(invoice.items):
            if y_position < 100:  # New page if needed
                pdf.showPage()
                y_position = 750
            
            pdf.drawString(60, y_position, item.product_name[:40])
            pdf.drawString(300, y_position, str(item.quantity))
            pdf.drawString(380, y_position, f"${item.unit_price:.2f}")
            pdf.drawString(480, y_position, f"${item.total_price:.2f}")
            
            # Line separator
            pdf.setStrokeColor(secondary_color)
            pdf.line(50, y_position - 5, 562, y_position - 5)
            
            y_position -= 20
        
        # Totals
        y_position = min(y_position, 200) - 50
        
        pdf.setFont("Helvetica", 10)
        pdf.drawString(400, y_position + 30, f"Subtotal: ${invoice.subtotal:.2f}")
        pdf.drawString(400, y_position + 15, f"Impuesto ({invoice.tax}%): ${invoice.subtotal * invoice.tax / 100:.2f}")
        pdf.setFont("Helvetica-Bold", 12)
        pdf.drawString(400, y_position, f"TOTAL: ${invoice.total:.2f}")
        
        # Notes
        if invoice.notes:
            pdf.setFont("Helvetica", 9)
            pdf.drawString(50, y_position - 30, "Notas:")
            pdf.drawString(50, y_position - 45, invoice.notes[:100])
        
        # Footer
        pdf.setFont("Helvetica", 8)
        pdf.setFillColor(secondary_color)
        pdf.drawString(50, 50, "Gracias por su compra!")
        pdf.drawString(50, 40, "NexuStock - El futuro del stock hoy")
        
        pdf.save()
        buffer.seek(0)
        
        return {"pdf_data": base64.b64encode(buffer.getvalue()).decode()}
        
    except Exception as e:
        return {"error": f"Error generando factura: {str(e)}"}