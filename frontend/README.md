# DeliveryPro — Frontend

Interface administrativa para operações de delivery, integrada à API FastAPI já existente neste projeto.

O frontend foi desenvolvido com **HTML, CSS e JavaScript nativos**. Não requer Node.js, npm, etapa de compilação ou instalação de bibliotecas.

## Requisitos

- Python instalado no ambiente virtual do projeto;
- API FastAPI iniciada em `http://localhost:8000`;
- navegador moderno.

## Como executar

Para iniciar a API e a interface pelo mesmo servidor, execute na pasta raiz:

```powershell
.\venv\Scripts\python.exe -m app.main
```

Abra [http://127.0.0.1:8000/frontend/](http://127.0.0.1:8000/frontend/) no navegador. A API e a interface usam a mesma porta; o Swagger fica em [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

Para desenvolvimento com recarga automática, inicie a API com este comando em um terminal:

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Em outro terminal, rode:

```powershell
Set-Location frontend
..\venv\Scripts\python.exe -m http.server 5173
```

Nesse modo, abra [http://localhost:5173](http://localhost:5173). Não abra `index.html` diretamente pelo Explorador de Arquivos: o navegador bloqueia as chamadas à API quando a página usa `file://`.

## Funcionalidades

- Painel com indicadores e pedidos recentes;
- Cadastro e login de administradores com sessão autenticada;
- Cadastro, consulta, edição e exclusão de clientes, produtos, pedidos, entregas e entregadores;
- Pesquisa, filtros por status e datas, e paginação no navegador;
- Formulários validados e confirmação antes de excluir registros;
- Alternância entre tema claro e escuro;
- Consumo das rotas e dos campos existentes na API, sem criar endpoints ou dados de demonstração.

## Conexão com a API

No modo integrado, o frontend usa automaticamente a mesma origem e porta da API. No modo de desenvolvimento separado (`localhost:5173`), usa `http://localhost:8000`. A URL pode ser alterada em **Configurações**; o valor fica salvo no armazenamento local do navegador.

O acesso ao painel e às rotas operacionais exige uma sessão autenticada. O cadastro e o login são feitos em `login.html`; após autenticar, o painel valida a sessão com a API. O token fica no armazenamento da sessão do navegador e é removido ao sair.

Configure `SECRET_KEY` no arquivo `.env` com pelo menos 32 bytes aleatórios. Gere uma chave com:

```powershell
.\venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(32))"
```

Swagger da API: [http://localhost:8000/docs](http://localhost:8000/docs).

As listas da API não oferecem paginação ou filtros. Por isso, pesquisa, filtros e paginação são aplicados localmente aos registros retornados. O mapa completo de endpoints, schemas e limitações está em [INTEGRACAO_OPENAPI.md](../INTEGRACAO_OPENAPI.md).

## Solução de problemas

- **A interface informa que a API está indisponível:** confirme se a API continua executando. No modo integrado, abra `http://127.0.0.1:8000/frontend/`; no modo separado, use `localhost:8000`.
- **A página não abre:** no modo integrado, acesse `http://127.0.0.1:8000/frontend/`; no modo separado, confirme se o servidor estático continua ativo em `http://localhost:5173`.
- **A API usa outro endereço:** altere a URL em **Configurações** e recarregue a página.
- **Aparece erro de conexão entre frontend e API:** prefira o modo integrado em `http://127.0.0.1:8000/frontend/`. No modo separado, use `http://localhost:5173` e confirme que a API está ativa em `http://localhost:8000`.

## Estrutura

```text
frontend/
├── app.js       # painel autenticado, navegação e integração com a API
├── index.html   # estrutura do painel
├── login.html   # cadastro e login de administradores
├── login.js     # chamadas de cadastro, login e validação da sessão
├── styles.css   # identidade visual e responsividade
└── README.md    # instruções do frontend
```
