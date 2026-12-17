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

O **DeliveryPro** é um sistema web para a gestão interna de operações de delivery. Ele reúne o cadastro de clientes, produtos e entregadores em um painel administrativo, onde a equipe pode registrar pedidos, organizar as saídas para entrega e acompanhar o andamento da operação.

### Como funciona na prática

1. **Prepare os cadastros.** Registre clientes com seus dados de contato e endereço, adicione produtos com preço e disponibilidade e cadastre os entregadores.
2. **Registre o pedido.** Selecione um cliente, adicione os produtos e informe as quantidades. A API verifica se os produtos estão disponíveis, grava o preço unitário de cada item e calcula o valor total. O pedido pode ser marcado como pendente, confirmado, entregue ou cancelado.
3. **Organize a entrega.** Vincule o pedido a um entregador e informe o endereço de destino. A equipe pode atualizar o status da entrega e o sistema registra a data quando ela é marcada como entregue.
4. **Acompanhe a operação.** O painel mostra os pedidos recentes, a distribuição dos pedidos por status e o total de entregas concluídas. As listas permitem pesquisar registros e aplicar filtros de acordo com o módulo.

### Como o sistema é construído

O painel usa **HTML, CSS e JavaScript** e consome uma **API REST em Python com FastAPI**. As operações do painel exigem autenticação de administrador com token JWT. O Pydantic valida os dados recebidos e o SQLAlchemy cuida da persistência em um banco **SQLite** ou **MySQL**. A documentação interativa fica disponível no Swagger em `/docs`, e o [guia de integração](INTEGRACAO_OPENAPI.md) detalha as rotas e os campos da API.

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

```text
ProjetoDelivery/
├── .env.example           # Modelo das variáveis de ambiente
├── app/                   # Backend FastAPI para a operação de delivery
│   ├── main.py            # Inicialização da API, arquivos estáticos e logs HTTP
│   ├── config.py          # Configuração do ambiente e da aplicação
│   ├── database.py        # Conexão e sessão do SQLAlchemy
│   ├── models.py          # Modelos que representam os registros no banco
│   ├── schemas.py         # Validação dos dados com Pydantic
│   ├── routes/            # Rotas de login, clientes, produtos, pedidos, entregas e entregadores
│   └── tests/             # Testes da API executados com pytest
├── frontend/              # Interface administrativa sem etapa de compilação
│   ├── index.html         # Página principal do painel
│   ├── app.js             # Dashboard e chamadas às rotas da API
│   ├── login.html         # Interface de cadastro e login
│   ├── login.js           # Comunicação com a API para autenticação
│   └── styles.css         # Estilos e responsividade do painel
├── docs/                  # Arquivos de apoio à documentação
│   └── images/            # Capturas do painel e da lista de pedidos
├── INTEGRACAO_OPENAPI.md  # Guia das rotas e dos campos de integração
├── requirements.txt       # Dependências Python
└── README.md              # Documentação do projeto
```

## 👨‍💻 Desenvolvedor

**Cleverson dos Passos**

[![GitHub](https://img.shields.io/badge/GitHub-Cleverson10C-24292F?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Cleverson10C)
[![Portfólio](https://img.shields.io/badge/Portf%C3%B3lio-www.cleversondev.com.br-0F766E?style=for-the-badge)](https://www.cleversondev.com.br/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Cleverson%20dos%20Passos-0A66C2?style=for-the-badge)](https://www.linkedin.com/in/cleverson-dos-passos/)
