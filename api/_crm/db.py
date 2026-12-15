"""Acesso ao Postgres.

Em ambiente serverless (Vercel) cada requisição abre uma conexão curta. Use a URL "pooled" do Neon
(com -pooler no host) para não esgotar conexões. As funções aqui devolvem dicts, como o PDO do PHP.
"""
from __future__ import annotations

from contextlib import contextmanager
from typing import Any, Iterator

import psycopg
from psycopg.rows import dict_row

from .config import settings


class DatabaseUnavailable(RuntimeError):
    pass


def connect() -> psycopg.Connection:
    url = settings.database_url
    if not url:
        raise DatabaseUnavailable("DATABASE_URL não configurada.")
    try:
        return psycopg.connect(url, row_factory=dict_row, connect_timeout=10, autocommit=True)
    except psycopg.OperationalError as exc:  # pragma: no cover - depende de rede
        raise DatabaseUnavailable("Não foi possível conectar ao banco de dados.") from exc


class Db:
    """Envelope fino sobre a conexão: one/all/scalar/execute/transaction."""

    def __init__(self, conn: psycopg.Connection):
        self.conn = conn

    def one(self, sql: str, params: Any = None) -> dict | None:
        with self.conn.cursor() as cur:
            cur.execute(sql, params)
            return cur.fetchone()

    def all(self, sql: str, params: Any = None) -> list[dict]:
        with self.conn.cursor() as cur:
            cur.execute(sql, params)
            return list(cur.fetchall())

    def scalar(self, sql: str, params: Any = None) -> Any:
        row = self.one(sql, params)
        if not row:
            return None
        return next(iter(row.values()))

    def execute(self, sql: str, params: Any = None) -> int:
        with self.conn.cursor() as cur:
            cur.execute(sql, params)
            return cur.rowcount

    @contextmanager
    def transaction(self) -> Iterator["Db"]:
        with self.conn.transaction():
            yield self


@contextmanager
def open_db() -> Iterator[Db]:
    conn = connect()
    try:
        yield Db(conn)
    finally:
        conn.close()


def get_db() -> Iterator[Db]:
    """Dependência do FastAPI: uma conexão por requisição."""
    with open_db() as db:
        yield db
