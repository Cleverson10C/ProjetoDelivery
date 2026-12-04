import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

os.environ["DATABASE_URL"] = "sqlite://"
os.environ["SECRET_KEY"] = "test-secret-key-with-at-least-32-bytes"

from app.database import Base, get_db
from app.main import app


@pytest.fixture(autouse=True)
def test_database():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    test_session_factory = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    def override_get_db():
        db = test_session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    yield test_session_factory
    app.dependency_overrides.pop(get_db, None)
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture(autouse=True)
def produto_padrao(test_database):
    from app.models import Produto

    with test_database() as db:
        produto = Produto(nome="Produto de teste", preco=10.0, disponivel=True)
        db.add(produto)
        db.commit()
        db.refresh(produto)
        return produto.id


@pytest.fixture
def client(test_database):
    with TestClient(app) as test_client:
        credentials = {
            "nome": "Admin de teste",
            "email": f"admin-{uuid4().hex}@example.com",
            "senha": "SenhaSegura123",
        }
        signup = test_client.post("/admins/", json=credentials)
        assert signup.status_code == 200

        login = test_client.post(
            "/admins/login",
            json={"email": credentials["email"], "senha": credentials["senha"]},
        )
        assert login.status_code == 200
        token = login.json()["access_token"]
        test_client.headers.update({"Authorization": f"Bearer {token}"})
        yield test_client
