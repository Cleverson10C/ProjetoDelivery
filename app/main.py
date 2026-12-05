import os
import logging
import time
from contextlib import asynccontextmanager
from pathlib import Path
import re
from uuid import uuid4

from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from app.config import DEBUG, LOG_LEVEL
from app.database import Base, engine
from app.routes.login import get_current_admin
from app.routes.routes_clientes import router as clientes_router
from app.routes.routes_pedidos import router as pedidos_router
from app.routes.routes_entregas import router as entregas_router
from app.routes.routes_produtos import router as produtos_router
from app.routes.routes_entregadores import router as entregadores_router
from app.routes.login import router as admins_router

logging.basicConfig(
    level=getattr(logging, LOG_LEVEL, logging.INFO),
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger("delivery.api")


@asynccontextmanager
async def lifespan(_: FastAPI):
    logger.info("Iniciando API; preparando banco de dados")
    try:
        Base.metadata.create_all(bind=engine)
    except Exception:
        logger.exception("Falha ao preparar o banco de dados")
        raise
    logger.info("Banco de dados pronto")
    yield
    logger.info("Encerrando API")

app = FastAPI(title="API Lanchonete Delivery", version="1.0.0", debug=DEBUG, lifespan=lifespan)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    supplied_request_id = request.headers.get("X-Request-ID", "")
    request_id = (
        supplied_request_id
        if len(supplied_request_id) <= 64 and re.fullmatch(r"[A-Za-z0-9._-]+", supplied_request_id)
        else uuid4().hex
    )
    started_at = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        elapsed_ms = (time.perf_counter() - started_at) * 1000
        logger.exception(
            "Falha não tratada na requisição request_id=%s method=%s path=%s elapsed_ms=%.2f",
            request_id,
            request.method,
            request.url.path,
            elapsed_ms,
        )
        raise

    elapsed_ms = (time.perf_counter() - started_at) * 1000
    response.headers["X-Request-ID"] = request_id
    logger.info(
        "Requisição concluída request_id=%s method=%s path=%s status=%s elapsed_ms=%.2f",
        request_id,
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    return response

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return RedirectResponse(url="/frontend/login.html")

# Incluir rotas
app.include_router(admins_router)
app.include_router(clientes_router, dependencies=[Depends(get_current_admin)])
app.include_router(pedidos_router, dependencies=[Depends(get_current_admin)])
app.include_router(entregas_router, dependencies=[Depends(get_current_admin)])
app.include_router(produtos_router, dependencies=[Depends(get_current_admin)])
app.include_router(entregadores_router, dependencies=[Depends(get_current_admin)])

# Permite abrir a interface pelo mesmo servidor e porta da API.
frontend_dir = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/frontend", StaticFiles(directory=frontend_dir, html=True), name="frontend")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=int(os.getenv("PORT", "8000")))


""" Para rodar o servidor, use o comando: 
    http://127.0.0.1:8000/frontend/ """
    
   # .\venv\Scripts\python.exe -m app.main 
