"""Aplicação FastAPI do CRM da corretora (mesmo padrão do tbd-saas)."""
from __future__ import annotations

import logging
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from .auth import cookie_kwargs, hash_password
from .config import settings
from .db import DatabaseUnavailable, open_db
from .http import ApiError, respond
from .routes import admin, auth, metrics, public, users, web

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s %(message)s")
log = logging.getLogger("crm")

app = FastAPI(title="Corretora — catálogo de imóveis", docs_url=None, redoc_url=None, openapi_url=None)
for module in (public, auth, admin, metrics, users):
    app.include_router(module.router, prefix="/api")
app.include_router(web.router)  # por último: tem a rota que pega todo o resto

MIGRATIONS_DIR = Path(__file__).parent / "migrations"
MIGRATE_LOCK = 7310222
_MIGRATED = False


def apply_migrations() -> list[str]:
    applied: list[str] = []
    with open_db() as db:
        if not db.scalar("SELECT pg_try_advisory_lock(%s)", (MIGRATE_LOCK,)):
            raise RuntimeError("outra migração em andamento")
        try:
            db.execute(
                """CREATE TABLE IF NOT EXISTS schema_migrations (
                       name VARCHAR(200) PRIMARY KEY,
                       applied_at TIMESTAMP NOT NULL DEFAULT (now() AT TIME ZONE 'UTC'))"""
            )
            done = {r["name"] for r in db.all("SELECT name FROM schema_migrations")}
            for path in sorted(MIGRATIONS_DIR.glob("*.sql")):
                if path.name in done:
                    continue
                with db.transaction():
                    db.execute(path.read_text(encoding="utf-8"))
                    db.execute("INSERT INTO schema_migrations (name) VALUES (%s)", (path.name,))
                applied.append(path.name)
            # Primeiro acesso: cria o usuário do admin a partir de ADMIN_EMAIL / ADMIN_PASSWORD.
            if settings.admin_email and settings.admin_password and not db.scalar(
                    "SELECT 1 FROM users WHERE password_hash <> '' LIMIT 1"):
                db.execute(
                    "INSERT INTO users (name, email, password_hash) VALUES (%s, %s, %s)",
                    (settings.admin_name, settings.admin_email, hash_password(settings.admin_password)),
                )
                log.info("[SETUP] usuário administrador criado")
        finally:
            db.scalar("SELECT pg_advisory_unlock(%s)", (MIGRATE_LOCK,))
    return applied


@app.middleware("http")
async def ensure_migrated(request: Request, call_next):
    global _MIGRATED
    if not _MIGRATED:
        try:
            applied = apply_migrations()
            if applied:
                log.info("[MIGRATE] aplicadas: %s", ", ".join(applied))
            _MIGRATED = True
        except Exception as exc:
            log.warning("[MIGRATE] não aplicada agora: %s", exc)
    return await call_next(request)


@app.middleware("http")
async def refresh_session_cookie(request: Request, call_next):
    response = await call_next(request)
    token = getattr(request.state, "refresh_cookie", None)
    if token:
        response.set_cookie(value=token, **cookie_kwargs())
    return response


@app.exception_handler(ApiError)
async def api_error_handler(_: Request, exc: ApiError):
    return respond(exc.payload, exc.status)


@app.exception_handler(DatabaseUnavailable)
async def db_error_handler(_: Request, exc: DatabaseUnavailable):
    log.error("[DB] %s", exc)
    return respond({"success": False, "error": "Banco de dados indisponível no momento. Tente de novo em instantes."}, 503)


@app.exception_handler(StarletteHTTPException)
async def http_error_handler(request: Request, exc: StarletteHTTPException):
    if exc.status_code in (404, 405):
        return respond({"success": False, "error": f"Rota não encontrada: {request.method} {request.url.path}"}, 404)
    return respond({"success": False, "error": str(exc.detail)}, exc.status_code)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(_: Request, exc: RequestValidationError):
    return respond({"success": False, "error": "Requisição inválida."}, 422)
