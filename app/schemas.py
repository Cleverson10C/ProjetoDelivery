from pydantic import BaseModel, ConfigDict, EmailStr, Field
from datetime import datetime
from typing import Literal, Optional

class ClienteBase(BaseModel):
    nome: str = Field(min_length=1)
    email: EmailStr
    telefone: str = Field(min_length=1)
    endereco: str = Field(min_length=1)

class ClienteCreate(ClienteBase):
    pass

class Cliente(ClienteBase):
    id: int
    criado_em: datetime

    model_config = ConfigDict(from_attributes=True)

class ProdutoBase(BaseModel):
    nome: str = Field(min_length=1)
    descricao: Optional[str] = None
    preco: float = Field(gt=0)
    disponivel: bool = True

class ProdutoCreate(ProdutoBase):
    pass

class Produto(ProdutoBase):
    id: int
    criado_em: datetime

    model_config = ConfigDict(from_attributes=True)

class PedidoItemCreate(BaseModel):
    produto_id: int = Field(gt=0)
    quantidade: int = Field(gt=0)

class PedidoItem(PedidoItemCreate):
    id: int
    preco_unitario: float = Field(gt=0)

    model_config = ConfigDict(from_attributes=True)

class PedidoBase(BaseModel):
    cliente_id: int = Field(gt=0)
    status: Literal["pendente", "confirmado", "entregue", "cancelado"] = "pendente"

class PedidoCreate(PedidoBase):
    itens: list[PedidoItemCreate] = Field(min_length=1)

class Pedido(PedidoBase):
    id: int
    valor_total: float = Field(gt=0)
    criado_em: datetime
    itens: list[PedidoItem] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)

class EntregaBase(BaseModel):
    pedido_id: int = Field(gt=0)
    entregador_id: int = Field(gt=0)
    endereco_entrega: str = Field(min_length=1)
    status: Literal["pendente", "em_transito", "entregue", "cancelada"] = "pendente"

class EntregaCreate(EntregaBase):
    pass

class Entrega(EntregaBase):
    id: int
    data_entrega: Optional[datetime] = None
    criado_em: datetime

    model_config = ConfigDict(from_attributes=True)

class EntregadorCreate(BaseModel):
    nome: str = Field(min_length=1)
    telefone: str = Field(min_length=1)

class Entregador(EntregadorCreate):
    id: int
    criado_em: datetime

    model_config = ConfigDict(from_attributes=True)

class AdminCreate(BaseModel):
    nome: str = Field(min_length=1)
    email: EmailStr
    senha: str = Field(min_length=6)
    
    model_config = ConfigDict(from_attributes=True)

class AdminLogin(BaseModel):
    email: EmailStr
    senha: str = Field(min_length=1)

class AccessToken(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"

class AdminPublic(BaseModel):
    id: int
    nome: str
    email: EmailStr
    criado_em: datetime

    model_config = ConfigDict(from_attributes=True)