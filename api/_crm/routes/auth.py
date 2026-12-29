"""Entrar, sair, sessão atual e troca de senha."""
from __future__ import annotations

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse

from ..auth import COOKIE_NAME, admin_auth, cookie_kwargs, create_session, destroy_session, hash_password, session_user, verify_password
from ..db import Db, get_db
from ..http import ApiError, ok, ok_data, read_json, to_json_safe

router = APIRouter()


@router.post("/auth/login")
async def login(request: Request, db: Db = Depends(get_db)):
    body = await read_json(request)
    email = str(body.get("email") or "").strip()
    password = str(body.get("password") or "")
    if not email or not password:
        raise ApiError(422, "Informe e-mail e senha.")
    user = db.one("SELECT id, name, email, password_hash FROM users WHERE lower(email) = lower(%s) AND active", (email,))
    if not user or not verify_password(password, user["password_hash"]):
        raise ApiError(401, "E-mail ou senha incorretos.")
    token = create_session(db, user["id"])
    resp = JSONResponse(to_json_safe({"success": True, "data": {"id": user["id"], "name": user["name"], "email": user["email"]}}))
    resp.set_cookie(value=token, **cookie_kwargs())
    return resp


@router.post("/auth/logout")
def logout(request: Request, db: Db = Depends(get_db)):
    destroy_session(db, request.cookies.get(COOKIE_NAME))
    resp = JSONResponse({"success": True})
    resp.delete_cookie(COOKIE_NAME, path="/")
    return resp


@router.get("/auth/me")
def me(request: Request, db: Db = Depends(get_db)):
    user = session_user(db, request)
    if not user:
        raise ApiError(401, "Não autenticado")
    return ok_data(user)


@router.put("/auth/password")
async def change_password(request: Request, user: dict = Depends(admin_auth), db: Db = Depends(get_db)):
    body = await read_json(request)
    current = str(body.get("current_password") or "")
    new = str(body.get("new_password") or "")
    row = db.one("SELECT password_hash FROM users WHERE id = %s", (user["id"],))
    if not row or not verify_password(current, row["password_hash"]):
        raise ApiError(422, "A senha atual não confere.")
    if len(new.encode()) > 72:
        raise ApiError(422, "A nova senha é longa demais. Use até 72 caracteres.")
    if len(new) < 8:
        raise ApiError(422, "A nova senha precisa ter pelo menos 8 caracteres.")
    db.execute("UPDATE users SET password_hash = %s WHERE id = %s", (hash_password(new), user["id"]))
    return ok(message="Senha alterada.")
