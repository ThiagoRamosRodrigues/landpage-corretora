"""Login por e-mail e senha: cookie httponly + tabela sessions (mesmo modelo do tbd-saas)."""
from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone

import bcrypt
from fastapi import Depends, Request

from .config import settings
from .db import Db, get_db
from .http import ApiError

COOKIE_NAME = "crm_session"
LIFETIME = timedelta(days=14)


def _now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=10)).decode()


def verify_password(password: str, password_hash: str | None) -> bool:
    if not password_hash:
        return False
    try:
        return bcrypt.checkpw(password.encode(), password_hash.encode())
    except ValueError:
        return False


def create_session(db: Db, user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    db.execute(
        "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (%s, %s, %s)",
        (_hash(token), user_id, _now() + LIFETIME),
    )
    db.execute("DELETE FROM sessions WHERE expires_at < %s", (_now(),))
    return token


def destroy_session(db: Db, token: str | None) -> None:
    if token:
        db.execute("DELETE FROM sessions WHERE token_hash = %s", (_hash(token),))


def cookie_kwargs() -> dict:
    return {
        "key": COOKIE_NAME,
        "httponly": True,
        "samesite": "lax",
        "secure": settings.cookie_secure,
        "path": "/",
        "max_age": int(LIFETIME.total_seconds()),
    }


def session_user(db: Db, request: Request) -> dict | None:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        return None
    row = db.one(
        """SELECT s.token_hash, s.expires_at, u.id, u.name, u.email
           FROM sessions s JOIN users u ON u.id = s.user_id AND u.active
           WHERE s.token_hash = %s AND s.expires_at > %s""",
        (_hash(token), _now()),
    )
    if not row:
        return None
    if row["expires_at"] - _now() < LIFETIME - timedelta(days=1):
        db.execute("UPDATE sessions SET expires_at = %s WHERE token_hash = %s", (_now() + LIFETIME, row["token_hash"]))
        request.state.refresh_cookie = token
    return {"id": row["id"], "name": row["name"], "email": row["email"]}


def admin_auth(request: Request, db: Db = Depends(get_db)) -> dict:
    user = session_user(db, request)
    if not user:
        raise ApiError(401, "Sua sessão terminou. Entre de novo.")
    return user
