# DeliveryPro

API de gestão de delivery feita com FastAPI, SQLAlchemy e SQLite/MySQL, com interface administrativa em HTML, CSS e JavaScript.

## Executar no Windows

Na raiz do projeto, crie o arquivo de ambiente a partir do exemplo e instale as dependências:

```powershell
Copy-Item .env.example .env
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Gere uma chave para `SECRET_KEY` antes de usar a aplicação fora de uma demonstração local:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Copie o valor gerado para `.env`. Depois inicie a API:

```powershell
python -m app.main
```

Abra a interface em <http://127.0.0.1:8000/frontend/> e a documentação da API em <http://127.0.0.1:8000/docs>. Para encerrar, use `Ctrl+C`.

O arquivo `.env` define `DATABASE_URL`, `SECRET_KEY` e `DEBUG`. Sem configuração adicional, o projeto usa SQLite em `delivery.db`. Para produção, configure uma chave secreta com pelo menos 32 bytes, `DEBUG=False` e uma URL de banco adequada ao ambiente. O `.env.example` usa SQLite para facilitar a demonstração local.

## Testes

Com o ambiente virtual ativo, execute:

```powershell
python -m pytest -q
```

Cada teste cria seu próprio banco SQLite temporário em memória. Os dados do banco de desenvolvimento não são usados pela suíte.

## Logs

A API registra inicialização e encerramento, preparação do banco, requisições HTTP com duração e identificador de correlação, além de eventos de autenticação. O identificador é retornado no cabeçalho `X-Request-ID`; um identificador fornecido pelo cliente é aceito quando tem formato seguro.

O nível padrão é `INFO`. Para ajustar, defina `LOG_LEVEL` no `.env`, por exemplo `LOG_LEVEL=DEBUG` ou `LOG_LEVEL=WARNING`. Senhas e tokens não são escritos nos logs. O SQLAlchemy não imprime consultas por padrão.

## Estrutura

- `app/main.py`: criação da aplicação, ciclo de vida, CORS, arquivos estáticos e logs HTTP.
- `app/routes/`: autenticação e operações dos recursos da API.
- `app/models.py` e `app/schemas.py`: modelos SQLAlchemy e validação Pydantic.
- `app/tests/`: testes pytest da API.
- `frontend/`: interface administrativa estática, sem etapa de build.
