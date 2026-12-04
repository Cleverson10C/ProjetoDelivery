from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Entregador
from app.schemas import EntregadorCreate, Entregador as EntregadorSchema

router = APIRouter(prefix="/entregadores", tags=["entregadores"])

@router.post("/", response_model=EntregadorSchema)
def criar_entregador(entregador: EntregadorCreate, db: Session = Depends(get_db)):
    novo_entregador = Entregador(**entregador.model_dump())
    db.add(novo_entregador)
    db.commit()
    db.refresh(novo_entregador)
    return novo_entregador

@router.get("/", response_model=list[EntregadorSchema])
def listar_entregadores(db: Session = Depends(get_db)):
    return db.query(Entregador).all()

@router.get("/{entregador_id}", response_model=EntregadorSchema)
def obter_entregador(entregador_id: int, db: Session = Depends(get_db)):
    entregador = db.query(Entregador).filter(Entregador.id == entregador_id).first()
    if not entregador:
        raise HTTPException(status_code=404, detail="Entregador não encontrado")
    return entregador

@router.put("/{entregador_id}", response_model=EntregadorSchema)
def atualizar_entregador(entregador_id: int, entregador: EntregadorCreate, db: Session = Depends(get_db)):
    db_entregador = db.query(Entregador).filter(Entregador.id == entregador_id).first()
    if not db_entregador:
        raise HTTPException(status_code=404, detail="Entregador não encontrado")
    
    for key, value in entregador.model_dump().items():
        setattr(db_entregador, key, value)
    db.commit()
    db.refresh(db_entregador)
    return db_entregador

@router.delete("/{entregador_id}")
def deletar_entregador(entregador_id: int, db: Session = Depends(get_db)):
    entregador = db.query(Entregador).filter(Entregador.id == entregador_id).first()
    if not entregador:
        raise HTTPException(status_code=404, detail="Entregador não encontrado")
    
    db.delete(entregador)
    db.commit()
    return {"message": "Entregador deletado com sucesso"}