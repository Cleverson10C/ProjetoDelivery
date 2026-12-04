def test_root(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Bem-vindo à API da Lanchonete Delivery"}
    assert response.headers.get("X-Request-ID")


def test_request_id_informado_e_devolvido(client):
    response = client.get("/", headers={"X-Request-ID": "teste-correlacao-123"})

    assert response.status_code == 200
    assert response.headers["X-Request-ID"] == "teste-correlacao-123"

def test_criar_cliente(client):
    response = client.post("/clientes/", json={
        "nome": "João Silva",
        "email": "joao@example.com",
        "telefone": "11999999999",
        "endereco": "Rua A, 123"
    })
    assert response.status_code == 200
    assert response.json()["nome"] == "João Silva"

def test_listar_clientes(client):
    response = client.get("/clientes/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_email_duplicado_retorna_400(client):
    payload = {
        "nome": "João Silva",
        "email": "joao-duplicado@example.com",
        "telefone": "11999999999",
        "endereco": "Rua A, 123",
    }
    assert client.post("/clientes/", json=payload).status_code == 200

    response = client.post("/clientes/", json=payload)

    assert response.status_code == 400
    assert response.json()["detail"] == "Email já registrado"
