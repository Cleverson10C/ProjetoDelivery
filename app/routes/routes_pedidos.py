from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Pedido, Cliente, PedidoItem, Produto
from app.schemas import PedidoCreate, Pedido as PedidoSchema

router = APIRouter(prefix="/pedidos", tags=["pedidos"])

@router.post("/", response_model=PedidoSchema)
def criar_pedido(pedido: PedidoCreate, db: Session = Depends(get_db)):
    cliente = db.query(Cliente).filter(Cliente.id == pedido.cliente_id).first()
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    
    itens = pedido.model_dump()["itens"]
    produtos = db.query(Produto).filter(Produto.id.in_({item["produto_id"] for item in itens})).all()
    produtos_por_id = {produto.id: produto for produto in produtos}
    if len(produtos_por_id) != len({item["produto_id"] for item in itens}):
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    if any(not produto.disponivel for produto in produtos):
        raise HTTPException(status_code=400, detail="Produto indisponível")

    valor_total = sum(
        produtos_por_id[item["produto_id"]].preco * item["quantidade"]
        for item in itens
    )
    novo_pedido = Pedido(
        cliente_id=pedido.cliente_id,
        valor_total=valor_total,
        status=pedido.status,
    )
    db.add(novo_pedido)
    db.flush()
    for item in itens:
        db.add(PedidoItem(
            pedido_id=novo_pedido.id,
            produto_id=item["produto_id"],
            quantidade=item["quantidade"],
            preco_unitario=produtos_por_id[item["produto_id"]].preco,
        ))
    db.commit()
    db.refresh(novo_pedido)
    return novo_pedido

@router.get("/", response_model=list[PedidoSchema])
def listar_pedidos(db: Session = Depends(get_db)):
    return db.query(Pedido).all()

@router.get("/{pedido_id}", response_model=PedidoSchema)
def obter_pedido(pedido_id: int, db: Session = Depends(get_db)):
    pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")
    return pedido

@router.put("/{pedido_id}", response_model=PedidoSchema)
def atualizar_pedido(pedido_id: int, pedido: PedidoCreate, db: Session = Depends(get_db)):
    db_pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if not db_pedido:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")

    cliente = db.query(Cliente).filter(Cliente.id == pedido.cliente_id).first()
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    
    itens = pedido.model_dump()["itens"]
    produtos = db.query(Produto).filter(Produto.id.in_({item["produto_id"] for item in itens})).all()
    produtos_por_id = {produto.id: produto for produto in produtos}
    if len(produtos_por_id) != len({item["produto_id"] for item in itens}):
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    if any(not produto.disponivel for produto in produtos):
        raise HTTPException(status_code=400, detail="Produto indisponível")

    db_pedido.cliente_id = pedido.cliente_id
    db_pedido.status = pedido.status
    db_pedido.valor_total = sum(
        produtos_por_id[item["produto_id"]].preco * item["quantidade"]
        for item in itens
    )
    db.query(PedidoItem).filter(PedidoItem.pedido_id == pedido_id).delete()
    for item in itens:
        db.add(PedidoItem(
            pedido_id=pedido_id,
            produto_id=item["produto_id"],
            quantidade=item["quantidade"],
            preco_unitario=produtos_por_id[item["produto_id"]].preco,
        ))
    db.commit()
    db.refresh(db_pedido)
    return db_pedido

@router.delete("/{pedido_id}")
def deletar_pedido(pedido_id: int, db: Session = Depends(get_db)):
    pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")
    
    db.delete(pedido)
    db.commit()
    return {"message": "Pedido deletado com sucesso"}
