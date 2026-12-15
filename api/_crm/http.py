"""Respostas no mesmo formato da API PHP: {"success": bool, "data"|"result"|"error": ...}."""
from __future__ import annotations

import json
from datetime import date, datetime, timezone
from decimal import Decimal
from typing import Any
from zoneinfo import ZoneInfo

from fastapi import Request
from fastapi.responses import JSONResponse

from .config import settings

# Colunas que o PHP gravava/devolvia em UTC e que o front converte sozinho (formatUtcDateTime).
UTC_KEYS: set[str] = set()


class ApiError(Exception):
    """Interrompe a requisição com uma resposta JSON pronta (equivale ao Response::json + exit do PHP)."""

    def __init__(self, status: int, error: str | None = None, **extra: Any):
        payload: dict[str, Any] = {"success": False}
        if error is not None:
            payload["error"] = error
        payload.update(extra)
        self.status = status
        self.payload = payload
        super().__init__(error or "erro")


def _fmt_dt(key: str | None, value: datetime) -> str:
    # O banco guarda tudo em UTC (sem fuso). Para exibição, converte para o fuso local,
    # exceto as colunas que o front já espera em UTC.
    if key in UTC_KEYS:
        return value.strftime("%Y-%m-%d %H:%M:%S")
    aware = value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value
    return aware.astimezone(ZoneInfo(settings.local_tz)).strftime("%Y-%m-%d %H:%M:%S")


def to_json_safe(value: Any, key: str | None = None) -> Any:
    if isinstance(value, dict):
        return {k: to_json_safe(v, k) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [to_json_safe(v, key) for v in value]
    if isinstance(value, datetime):
        return _fmt_dt(key, value)
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, Decimal):
        return int(value) if value == value.to_integral_value() else float(value)
    return value


def respond(payload: dict, status: int = 200) -> JSONResponse:
    return JSONResponse(to_json_safe(payload), status_code=status)


def ok_data(data: Any, status: int = 200, **extra: Any) -> JSONResponse:
    return respond({"success": True, "data": data, **extra}, status)


def ok_result(result: Any, status: int = 200, **extra: Any) -> JSONResponse:
    return respond({"success": True, "result": result, **extra}, status)


def ok(status: int = 200, **extra: Any) -> JSONResponse:
    return respond({"success": True, **extra}, status)


async def read_json(request: Request) -> dict:
    """Igual ao readJsonBody() do PHP: corpo inválido ou ausente vira {}."""
    raw = await request.body()
    if not raw:
        return {}
    try:
        decoded = json.loads(raw)
    except (ValueError, UnicodeDecodeError):
        return {}
    return decoded if isinstance(decoded, dict) else {}


def truthy(value: Any) -> bool:
    """Equivale ao !empty() do PHP para valores vindos de JSON."""
    if value is None or value is False:
        return False
    if isinstance(value, (int, float)):
        return value != 0
    if isinstance(value, str):
        return value not in ("", "0")
    if isinstance(value, (list, dict)):
        return len(value) > 0
    return bool(value)
