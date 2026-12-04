from datetime import datetime, timedelta, timezone
import logging

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash
from sqlalchemy.orm import Session
from app.config import SECRET_KEY
from app.database import get_db
from app.models import Admin
from app.schemas import AccessToken, AdminCreate, AdminLogin, AdminPublic

router = APIRouter(prefix="/admins", tags=["admins"])
logger = logging.getLogger("delivery.auth")
password_hash = PasswordHash.recommended()
bearer_scheme = HTTPBearer(auto_error=False)
ACCESS_TOKEN_EXPIRE_MINUTES = 60

@router.post("/", response_model=AdminPublic)
def criar_admin(admin: AdminCreate, db: Session = Depends(get_db)):
    db_admin = db.query(Admin).filter(Admin.email == admin.email).first()
    if db_admin:
        raise HTTPException(status_code=400, detail="Email já registrado")
    
    novo_admin = Admin(
        nome=admin.nome,
        email=admin.email,
        senha=password_hash.hash(admin.senha),
    )
    db.add(novo_admin)
    db.commit()
    db.refresh(novo_admin)
    logger.info("Administrador cadastrado admin_id=%s", novo_admin.id)
    return novo_admin


@router.post("/login", response_model=AccessToken)
def login_admin(credentials: AdminLogin, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.email == credentials.email).first()
    if admin is None or not password_hash.verify(credentials.senha, admin.senha):
        logger.warning("Falha no login de administrador")
        raise HTTPException(
            status_code=401,
            detail="E-mail ou senha inválidos.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = jwt.encode(
        {
            "sub": str(admin.id),
            "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        },
        SECRET_KEY,
        algorithm="HS256",
    )
    logger.info("Login de administrador concluído admin_id=%s", admin.id)
    return {"access_token": access_token, "token_type": "bearer"}


def get_current_admin(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Admin:
    unauthorized = HTTPException(
        status_code=401,
        detail="Autenticação necessária.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None:
        raise unauthorized

    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=["HS256"])
        admin_id = int(payload["sub"])
    except (InvalidTokenError, KeyError, TypeError, ValueError):
        raise unauthorized from None

    admin = db.query(Admin).filter(Admin.id == admin_id).first()
    if admin is None:
        raise unauthorized
    return admin


@router.get("/me", response_model=AdminPublic)
def obter_admin_atual(admin: Admin = Depends(get_current_admin)):
    return admin
