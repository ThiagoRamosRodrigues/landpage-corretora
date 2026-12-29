"""Acessos ao admin: lista, convite, link para definir senha e remoção."""
from __future__ import annotations

import re
import secrets
from datetime import timedelta

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse

from ..auth import _hash, _now, admin_auth, cookie_kwargs, create_session, hash_password
from ..db import Db, get_db
from ..http import ApiError, ok_data, read_json
from ..config import settings

router = APIRouter()

LINK_LIFETIME = timedelta(days=3)


def new_password(body: dict, key: str) -> str:
    value = str(body.get(key) or "")
    if len(value) < 8:
        raise ApiError(422, "A senha precisa ter pelo menos 8 caracteres.")
    if len(value.encode()) > 72:
        raise ApiError(422, "A senha é longa demais. Use até 72 caracteres.")
    return value


def user_list(db: Db) -> list[dict]:
    return db.all("SELECT id, name, email, password_hash <> '' AS ready FROM users WHERE active ORDER BY id")


@router.get("/admin/users", dependencies=[Depends(admin_auth)])
def users(db: Db = Depends(get_db)):
    return ok_data(user_list(db))


@router.post("/admin/users", dependencies=[Depends(admin_auth)])
async def add_user(request: Request, db: Db = Depends(get_db)):
    body = await read_json(request)
    name, email = str(body.get("name") or "").strip()[:120], str(body.get("email") or "").strip().lower()
    if not name:
        raise ApiError(422, "Preencha o nome.")
    if len(email) > 190 or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise ApiError(422, "E-mail inválido.")
    if db.scalar("SELECT 1 FROM users WHERE lower(email) = %s", (email,)):
        raise ApiError(422, "Este e-mail já tem acesso.")
    db.execute("INSERT INTO users (name, email, password_hash) VALUES (%s, %s, '')", (name, email))
    return ok_data(user_list(db), 201)


@router.post("/admin/users/{uid}/link", dependencies=[Depends(admin_auth)])
def password_link(uid: int, db: Db = Depends(get_db)):
    if not db.scalar("SELECT 1 FROM users WHERE id = %s AND active", (uid,)):
        raise ApiError(404, "Acesso não encontrado.")
    token = secrets.token_urlsafe(32)
    with db.transaction():
        db.execute("DELETE FROM password_links WHERE user_id = %s OR expires_at < %s", (uid, _now()))
        db.execute("INSERT INTO password_links (token_hash, user_id, expires_at) VALUES (%s, %s, %s)",
                   (_hash(token), uid, _now() + LINK_LIFETIME))
    # Depois do "#" o código não vai para o servidor nem para registros de acesso.
    return ok_data({"url": f"{settings.site_url}/admin/senha#{token}"})


@router.delete("/admin/users/{uid}")
def remove_user(uid: int, me: dict = Depends(admin_auth), db: Db = Depends(get_db)):
    if uid == me["id"]:
        raise ApiError(422, "Você não pode remover o seu próprio acesso.")
    if not db.execute("DELETE FROM users WHERE id = %s", (uid,)):
        raise ApiError(404, "Acesso não encontrado.")
    return ok_data(user_list(db))


@router.post("/auth/password-link")
async def use_link(request: Request, db: Db = Depends(get_db)):
    """Público: quem tem o link define a senha e já entra. O link vale uma vez só."""
    body = await read_json(request)
    password = new_password(body, "password")
    with db.transaction():
        row = db.one("DELETE FROM password_links WHERE token_hash = %s AND expires_at > %s RETURNING user_id",
                     (_hash(str(body.get("token") or "")), _now()))
        if not row:
            raise ApiError(422, "Este link já foi usado ou venceu. Peça um novo.")
        db.execute("UPDATE users SET password_hash = %s WHERE id = %s", (hash_password(password), row["user_id"]))
        db.execute("DELETE FROM sessions WHERE user_id = %s", (row["user_id"],))
        token = create_session(db, row["user_id"])
    user = db.one("SELECT id, name, email FROM users WHERE id = %s", (row["user_id"],))
    resp = JSONResponse({"success": True, "data": user})
    resp.set_cookie(value=token, **cookie_kwargs())
    return resp
