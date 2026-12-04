from sqlalchemy import Column, ForeignKey, Integer, String, Float, DateTime, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base

def utc_now():
    return datetime.now(timezone.utc)
class Cliente(Base):
    __tablename__ = "clientes"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    telefone = Column(String(20), nullable=False)
    endereco = Column(String(255), nullable=False)
    criado_em = Column(DateTime, default=utc_now)

class Produto(Base):
    __tablename__ = "produtos"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    descricao = Column(String(255))
    preco = Column(Float, nullable=False)
    disponivel = Column(Boolean, default=True)
    criado_em = Column(DateTime, default=utc_now)

class Pedido(Base):
    __tablename__ = "pedidos"
    
    id = Column(Integer, primary_key=True, index=True)
    cliente_id = Column(Integer, nullable=False)
    valor_total = Column(Float, nullable=False)
    status = Column(String(50), default="pendente")
    criado_em = Column(DateTime, default=utc_now)
    itens = relationship("PedidoItem", cascade="all, delete-orphan")

class PedidoItem(Base):
    __tablename__ = "pedido_itens"

    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id"), nullable=False)
    produto_id = Column(Integer, ForeignKey("produtos.id"), nullable=False)
    quantidade = Column(Integer, nullable=False)
    preco_unitario = Column(Float, nullable=False)
    
class Entrega(Base):
    __tablename__ = "entregas"
    
    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id"), nullable=False)
    entregador_id = Column(Integer, ForeignKey("entregadores.id"), nullable=False)
    endereco_entrega = Column(String(255), nullable=False)
    status = Column(String(50), default="pendente")
    data_entrega = Column(DateTime, nullable=True)
    criado_em = Column(DateTime, default=utc_now)
    entregador = relationship("Entregador", backref="entregas")
    
class Entregador(Base):
    __tablename__ = "entregadores"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    telefone = Column(String(20), nullable=False)
    criado_em = Column(DateTime, default=utc_now)
    
class Admin(Base):
    __tablename__ = "admins"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    senha = Column(String(255), nullable=False)
    criado_em = Column(DateTime, default=utc_now)