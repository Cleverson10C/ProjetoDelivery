from uuid import uuid4

from fastapi.testclient import TestClient
from pwdlib import PasswordHash

from app.models import Admin
from app.main import app

password_hash = PasswordHash.recommended()


def test_criar_admin_salva_hash_e_nao_retorna_senha(client, test_database):
    email = f"admin-{uuid4().hex}@example.com"
    senha = "SenhaSegura123"

    response = client.post(
        "/admins/",
        json={"nome": "Admin", "email": email, "senha": senha},
    )

    assert response.status_code == 200
    assert "senha" not in response.json()

    with test_database() as db:
        admin = db.query(Admin).filter(Admin.email == email).one()
        assert admin.senha != senha
        assert password_hash.verify(senha, admin.senha)


def test_token_autentica_admin_e_protege_rotas(client):
    response = client.get("/admins/me")

    assert response.status_code == 200
    assert response.json()["nome"] == "Admin de teste"
    assert "senha" not in response.json()


def test_rotas_operacionais_exigem_autenticacao():
    with TestClient(app) as unauthenticated_client:
        response = unauthenticated_client.get("/clientes/")

    assert response.status_code == 401


def test_login_com_senha_incorreta_nao_autentica(client, caplog):
    response = client.post(
        "/admins/login",
        json={"email": "admin@example.com", "senha": "senha-incorreta"},
    )

    assert response.status_code == 401
    assert "Falha no login de administrador" in caplog.text
    assert "senha-incorreta" not in caplog.text


def test_cadastro_de_admin_com_email_duplicado_retorna_400(client):
    payload = {
        "nome": "Admin adicional",
        "email": f"duplicado-{uuid4().hex}@example.com",
        "senha": "SenhaSegura123",
    }
    primeira_resposta = client.post("/admins/", json=payload)
    response = client.post(
        "/admins/",
        json=payload,
    )

    assert primeira_resposta.status_code == 200
    assert response.status_code == 400
