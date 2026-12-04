def test_criar_pedido(client):
    # Criar cliente primeiro
    cliente_response = client.post("/clientes/", json={
        "nome": "Maria Silva",
        "email": "maria@example.com",
        "telefone": "11988888888",
        "endereco": "Rua B, 456"
    })
    cliente_id = cliente_response.json()["id"]
    
    # Criar pedido
    response = client.post("/pedidos/", json={
        "cliente_id": cliente_id,
        "itens": [{"produto_id": 1, "quantidade": 1}],
        "status": "pendente"
    })
    assert response.status_code == 200
    assert response.json()["valor_total"] == 10.00

def test_listar_pedidos(client):
    response = client.get("/pedidos/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_obter_pedido(client):
    # Criar cliente
    cliente_response = client.post("/clientes/", json={
        "nome": "Pedro Costa",
        "email": "pedro@example.com",
        "telefone": "11987654321",
        "endereco": "Rua C, 789"
    })
    cliente_id = cliente_response.json()["id"]
    
    # Criar pedido
    pedido_response = client.post("/pedidos/", json={
        "cliente_id": cliente_id,
        "itens": [{"produto_id": 1, "quantidade": 1}],
        "status": "pendente"
    })
    pedido_id = pedido_response.json()["id"]
    
    # Obter pedido
    response = client.get(f"/pedidos/{pedido_id}")
    assert response.status_code == 200
    assert response.json()["id"] == pedido_id

def test_atualizar_pedido(client):
    # Criar cliente
    cliente_response = client.post("/clientes/", json={
        "nome": "Ana Silva",
        "email": "ana@example.com",
        "telefone": "11986543210",
        "endereco": "Rua D, 321"
    })
    cliente_id = cliente_response.json()["id"]
    
    # Criar pedido
    pedido_response = client.post("/pedidos/", json={
        "cliente_id": cliente_id,
        "itens": [{"produto_id": 1, "quantidade": 1}],
        "status": "pendente"
    })
    pedido_id = pedido_response.json()["id"]
    
    # Atualizar pedido
    response = client.put(f"/pedidos/{pedido_id}", json={
        "cliente_id": cliente_id,
        "itens": [{"produto_id": 1, "quantidade": 2}],
        "status": "confirmado"
    })
    assert response.status_code == 200
    assert response.json()["status"] == "confirmado"

def test_deletar_pedido(client):
    # Criar cliente
    cliente_response = client.post("/clientes/", json={
        "nome": "Carlos Lima",
        "email": "carlos@example.com",
        "telefone": "11985432109",
        "endereco": "Rua E, 654"
    })
    cliente_id = cliente_response.json()["id"]
    
    # Criar pedido
    pedido_response = client.post("/pedidos/", json={
        "cliente_id": cliente_id,
        "itens": [{"produto_id": 1, "quantidade": 1}],
        "status": "pendente"
    })
    pedido_id = pedido_response.json()["id"]
    
    # Deletar pedido
    response = client.delete(f"/pedidos/{pedido_id}")
    assert response.status_code == 200
    assert response.json()["message"] == "Pedido deletado com sucesso"

def test_pedido_exige_produto(client):
    cliente_response = client.post("/clientes/", json={
        "nome": "Cliente sem produto",
        "email": "sem-produto@example.com",
        "telefone": "11980000000",
        "endereco": "Rua J, 100"
    })

    response = client.post("/pedidos/", json={
        "cliente_id": cliente_response.json()["id"],
        "status": "pendente"
    })

    assert response.status_code == 422