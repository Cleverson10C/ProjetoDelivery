# Integração da API

A API FastAPI está definida em `app/main.py`. A documentação OpenAPI interativa fica em `/docs` quando o servidor está em execução.

## Autenticação

| Método | Caminho | Acesso | Uso |
| --- | --- | --- | --- |
| POST | `/admins/` | Público | Cadastra um administrador (`nome`, `email`, `senha`) |
| POST | `/admins/login` | Público | Retorna um token Bearer |
| GET | `/admins/me` | Bearer | Retorna os dados do administrador autenticado |

As rotas operacionais abaixo exigem `Authorization: Bearer <access_token>`. Os tokens expiram após 60 minutos.

## Recursos operacionais

Todos os recursos oferecem `POST /`, `GET /`, `GET /{id}`, `PUT /{id}` e `DELETE /{id}`. Os endpoints de coleção retornam uma lista completa, sem paginação ou filtros no servidor.

| Recurso | Caminho | Campos principais |
| --- | --- | --- |
| Clientes | `/clientes` | `nome`, `email`, `telefone`, `endereco` |
| Produtos | `/produtos` | `nome`, `descricao`, `preco`, `disponivel` |
| Pedidos | `/pedidos` | `cliente_id`, `status`, `itens` (`produto_id`, `quantidade`); o total e os preços unitários são calculados pela API |
| Entregas | `/entregas` | `pedido_id`, `entregador_id`, `endereco_entrega`, `status` |
| Entregadores | `/entregadores` | `nome`, `telefone` |

Status aceitos para pedidos: `pendente`, `confirmado`, `entregue`, `cancelado`. Status aceitos para entregas: `pendente`, `em_transito`, `entregue`, `cancelada`.

## Respostas e limitações

- Schemas de entrada são validados pelo Pydantic; erros de validação retornam HTTP 422.
- Registros ou relacionamentos inexistentes retornam HTTP 404. E-mails duplicados de clientes ou administradores retornam HTTP 400.
- Senhas de administrador são armazenadas com hash e não são incluídas nas respostas públicas.
- A API não fornece endpoints para edição parcial, paginação, pesquisa, filtros ou exclusão em lote.
- A configuração CORS atual permite `http://localhost:5173` e `http://127.0.0.1:5173`.

Consulte `/openapi.json` ou `/docs` para os schemas completos e atualizados.
