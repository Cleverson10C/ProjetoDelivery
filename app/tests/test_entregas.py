def criar_entregador(client):
    response = client.post("/entregadores/", json={
        "nome": "Entregador de teste",
        "telefone": "11999999999"
    })
    return response.json()["id"]

def test_criar_entrega(client):
    # Criar cliente
    cliente_response = client.post("/clientes/", json={
        "nome": "Lucas Santos",
        "email": "lucas@example.com",
        "telefone": "11984321098",
        "endereco": "Rua F, 987"
    })
    cliente_id = cliente_response.json()["id"]
    
    # Criar pedido
    pedido_response = client.post("/pedidos/", json={
        "cliente_id": cliente_id,
        "itens": [{"produto_id": 1, "quantidade": 1}],
        "status": "pendente"
    })
    pedido_id = pedido_response.json()["id"]
    entregador_id = criar_entregador(client)
    
    # Criar entrega
    response = client.post("/entregas/", json={
        "pedido_id": pedido_id,
        "entregador_id": entregador_id,
        "endereco_entrega": "Rua F, 987",
        "status": "pendente"
    })
    assert response.status_code == 200
    assert response.json()["status"] == "pendente"

def test_listar_entregas(client):
    response = client.get("/entregas/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_obter_entrega(client):
    # Criar cliente
    cliente_response = client.post("/clientes/", json={
        "nome": "Fernanda Oliveira",
        "email": "fernanda@example.com",
        "telefone": "11983210987",
        "endereco": "Rua G, 147"
    })
    cliente_id = cliente_response.json()["id"]
    
    # Criar pedido
    pedido_response = client.post("/pedidos/", json={
        "cliente_id": cliente_id,
        "itens": [{"produto_id": 1, "quantidade": 1}],
        "status": "pendente"
    })
    pedido_id = pedido_response.json()["id"]
    entregador_id = criar_entregador(client)
    
    # Criar entrega
    entrega_response = client.post("/entregas/", json={
        "pedido_id": pedido_id,
        "entregador_id": entregador_id,
        "endereco_entrega": "Rua G, 147",
        "status": "pendente"
    })
    entrega_id = entrega_response.json()["id"]
    
    # Obter entrega
    response = client.get(f"/entregas/{entrega_id}")
    assert response.status_code == 200
    assert response.json()["id"] == entrega_id

def test_atualizar_entrega(client):
    # Criar cliente
    cliente_response = client.post("/clientes/", json={
        "nome": "Roberto Martins",
        "email": "roberto@example.com",
        "telefone": "11982109876",
        "endereco": "Rua H, 258"
    })
    cliente_id = cliente_response.json()["id"]
    
    # Criar pedido
    pedido_response = client.post("/pedidos/", json={
        "cliente_id": cliente_id,
        "itens": [{"produto_id": 1, "quantidade": 1}],
        "status": "pendente"
    })
    pedido_id = pedido_response.json()["id"]
    entregador_id = criar_entregador(client)
    
    # Criar entrega
    entrega_response = client.post("/entregas/", json={
        "pedido_id": pedido_id,
        "entregador_id": entregador_id,
        "endereco_entrega": "Rua H, 258",
        "status": "pendente"
    })
    entrega_id = entrega_response.json()["id"]
    
    # Atualizar entrega
    response = client.put(f"/entregas/{entrega_id}", json={
        "pedido_id": pedido_id,
        "entregador_id": entregador_id,
        "endereco_entrega": "Rua H, 258",
        "status": "entregue"
    })
    assert response.status_code == 200
    assert response.json()["status"] == "entregue"
    assert response.json()["data_entrega"] is not None

def test_deletar_entrega(client):
    # Criar cliente
    cliente_response = client.post("/clientes/", json={
        "nome": "Juliana Costa",
        "email": "juliana@example.com",
        "telefone": "11981098765",
        "endereco": "Rua I, 369"
    })
    cliente_id = cliente_response.json()["id"]
    
    # Criar pedido
    pedido_response = client.post("/pedidos/", json={
        "cliente_id": cliente_id,
        "itens": [{"produto_id": 1, "quantidade": 1}],
        "status": "pendente"
    })
    pedido_id = pedido_response.json()["id"]
    entregador_id = criar_entregador(client)
    
    # Criar entrega
    entrega_response = client.post("/entregas/", json={
        "pedido_id": pedido_id,
        "entregador_id": entregador_id,
        "endereco_entrega": "Rua I, 369",
        "status": "pendente"
    })
    entrega_id = entrega_response.json()["id"]
    
    # Deletar entrega
    response = client.delete(f"/entregas/{entrega_id}")
    assert response.status_code == 200
    assert response.json()["message"] == "Entrega deletada com sucesso"