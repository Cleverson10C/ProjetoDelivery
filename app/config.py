import os
import secrets
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./delivery.db")
configured_secret_key = os.getenv("SECRET_KEY")
if configured_secret_key and len(configured_secret_key.encode("utf-8")) < 32:
    raise RuntimeError("SECRET_KEY deve conter pelo menos 32 bytes.")
SECRET_KEY = configured_secret_key or secrets.token_urlsafe(32)
DEBUG = os.getenv("DEBUG", "False").strip().lower() in {"1", "true", "yes", "on"}
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").strip().upper()
