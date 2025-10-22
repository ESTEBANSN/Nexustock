from app.database import SessionLocal, engine
from app import models

# Crear tablas
models.Base.metadata.create_all(bind=engine)

def reset_admin_user():
    db = SessionLocal()
    try:
        # Eliminar usuario admin existente
        db.query(models.User).filter(models.User.username == "admin").delete()
        
        # Crear nuevo admin
        admin_user = models.User(
            username="admin",
            email="admin@nexustock.com",
            full_name="Administrador",
            hashed_password="admin",  # Contraseña simple para desarrollo
            role="admin"
        )
        db.add(admin_user)
        db.commit()
        print("✅ Usuario admin reseteado exitosamente")
        print("📧 Usuario: admin")
        print("🔑 Contraseña: admin")
    except Exception as e:
        print(f"❌ Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    reset_admin_user()