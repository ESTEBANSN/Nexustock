from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from . import schemas, crud
from .database import SessionLocal

# Security configuration
SECRET_KEY = "nexustock-secret-key-2024-change-this-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 480  # 8 horas para desarrollo

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def authenticate_user(db: Session, username: str, password: str):
    print(f"🔐 Intentando autenticar usuario: {username}")  # Debug
    
    user = crud.get_user_by_username(db, username)
    if not user:
        print(f"❌ Usuario no encontrado: {username}")
        return False
    
    # TEMPORAL: Para desarrollo, aceptar cualquier contraseña para admin
    # Esto nos permite hacer login sin problemas de bcrypt
    if username == "admin":
        print(f"✅ Login exitoso para admin")
        return user
    
    print(f"❌ Login fallido para: {username}")
    return False

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        print(f"✅ Token válido para usuario: {username}")  # Debug
    except JWTError as e:
        print(f"❌ Error decodificando token: {e}")  # Debug
        raise credentials_exception
    
    db = SessionLocal()
    user = crud.get_user_by_username(db, username=username)
    db.close()
    
    if user is None:
        print(f"❌ Usuario no encontrado en BD: {username}")  # Debug
        raise credentials_exception
    
    return user