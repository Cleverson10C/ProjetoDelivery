# 🛵 DeliveryPro

<p align="center">
  <a href="docs/images/delivery.webp"><img src="docs/images/delivery.webp" alt="Interface administrativa do DeliveryPro" width="47%"></a>
  <a href="docs/images/delivery-pedidos.webp"><img src="docs/images/delivery-pedidos.webp" alt="Lista de pedidos do DeliveryPro com dados de exemplo" width="47%"></a>
</p>

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-00796B?style=for-the-badge&logo=fastapi&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-A52A2A?style=for-the-badge&logo=sqlalchemy&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

## 📋 Sobre o projeto

API de gestão de delivery feita com FastAPI, SQLAlchemy e SQLite/MySQL, com interface administrativa em HTML, CSS e JavaScript.

## 🚀 Como executar no Windows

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

## 🧪 Testes

Com o ambiente virtual ativo, execute:

```powershell
python -m pytest -q
```

Cada teste cria seu próprio banco SQLite temporário em memória. Os dados do banco de desenvolvimento não são usados pela suíte.

## 📋 Logs

A API registra inicialização e encerramento, preparação do banco, requisições HTTP com duração e identificador de correlação, além de eventos de autenticação. O identificador é retornado no cabeçalho `X-Request-ID`; um identificador fornecido pelo cliente é aceito quando tem formato seguro.

O nível padrão é `INFO`. Para ajustar, defina `LOG_LEVEL` no `.env`, por exemplo `LOG_LEVEL=DEBUG` ou `LOG_LEVEL=WARNING`. Senhas e tokens não são escritos nos logs. O SQLAlchemy não imprime consultas por padrão.

## 🗂️ Estrutura do projeto

- `app/main.py`: criação da aplicação, ciclo de vida, CORS, arquivos estáticos e logs HTTP.
- `app/routes/`: autenticação e operações dos recursos da API.
- `app/models.py` e `app/schemas.py`: modelos SQLAlchemy e validação Pydantic.
- `app/tests/`: testes pytest da API.
- `frontend/`: interface administrativa estática, sem etapa de build.

## 👨‍💻 Desenvolvedor

**Cleverson dos Passos**

[![GitHub](https://img.shields.io/badge/GitHub-Cleverson10C-24292F?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Cleverson10C)
[![Portfólio](https://img.shields.io/badge/Portf%C3%B3lio-www.cleversondev.com.br-0F766E?style=for-the-badge)](https://www.cleversondev.com.br/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Cleverson%20dos%20Passos-0A66C2?style=for-the-badge)](https://www.linkedin.com/in/cleverson-dos-passos/)
