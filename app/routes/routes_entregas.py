from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Entrega, Entregador, Pedido
from app.models import utc_now
from app.schemas import EntregaCreate, Entrega as EntregaSchema

router = APIRouter(prefix="/entregas", tags=["entregas"])

@router.post("/", response_model=EntregaSchema)
def criar_entrega(entrega: EntregaCreate, db: Session = Depends(get_db)):
    pedido = db.query(Pedido).filter(Pedido.id == entrega.pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")

    entregador = db.query(Entregador).filter(Entregador.id == entrega.entregador_id).first()
    if not entregador:
        raise HTTPException(status_code=404, detail="Entregador não encontrado")
    
    nova_entrega = Entrega(**entrega.model_dump())
    nova_entrega.data_entrega = utc_now() if entrega.status == "entregue" else None
    db.add(nova_entrega)
    db.commit()
    db.refresh(nova_entrega)
    return nova_entrega

@router.get("/", response_model=list[EntregaSchema])
def listar_entregas(db: Session = Depends(get_db)):
    return db.query(Entrega).all()

@router.get("/{entrega_id}", response_model=EntregaSchema)
def obter_entrega(entrega_id: int, db: Session = Depends(get_db)):
    entrega = db.query(Entrega).filter(Entrega.id == entrega_id).first()
    if not entrega:
        raise HTTPException(status_code=404, detail="Entrega não encontrada")
    return entrega

@router.put("/{entrega_id}", response_model=EntregaSchema)
def atualizar_entrega(entrega_id: int, entrega: EntregaCreate, db: Session = Depends(get_db)):
    db_entrega = db.query(Entrega).filter(Entrega.id == entrega_id).first()
    if not db_entrega:
        raise HTTPException(status_code=404, detail="Entrega não encontrada")

    pedido = db.query(Pedido).filter(Pedido.id == entrega.pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")

    entregador = db.query(Entregador).filter(Entregador.id == entrega.entregador_id).first()
    if not entregador:
        raise HTTPException(status_code=404, detail="Entregador não encontrado")
    
    for key, value in entrega.model_dump().items():
        setattr(db_entrega, key, value)
    db_entrega.data_entrega = utc_now() if entrega.status == "entregue" else None
    db.commit()
    db.refresh(db_entrega)
    return db_entrega

@router.delete("/{entrega_id}")
def deletar_entrega(entrega_id: int, db: Session = Depends(get_db)):
    entrega = db.query(Entrega).filter(Entrega.id == entrega_id).first()
    if not entrega:
        raise HTTPException(status_code=404, detail="Entrega não encontrada")
    
    db.delete(entrega)
    db.commit()
    return {"message": "Entrega deletada com sucesso"}