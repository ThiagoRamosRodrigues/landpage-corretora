"""Leitura e validação de imóveis, compartilhadas pelas rotas públicas e do admin."""
from __future__ import annotations

import re
import unicodedata
from decimal import Decimal, InvalidOperation
from typing import Any

from .db import Db
from .http import ApiError

STAGES = {"lancamento", "em_breve", "venda", "pronto", "aluguel"}
UFS = {"AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR",
       "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"}

COLUMNS = """p.id, p.slug, p.title, p.summary, p.description, p.stage, p.kind, p.city, p.state,
             p.neighborhood, p.developer, p.price, p.bedrooms, p.suites, p.parking, p.area,
             p.features, p.legal, p.published, p.featured, p.created_at, p.updated_at"""


def slugify(text: str) -> str:
    norm = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    slug = re.sub(r"[^a-z0-9]+", "-", norm.lower()).strip("-")
    return slug[:120] or "imovel"


def unique_slug(db: Db, base: str, exclude_id: int | None = None) -> str:
    slug, n = base, 2
    while db.scalar("SELECT 1 FROM properties WHERE slug = %s AND id IS DISTINCT FROM %s", (slug, exclude_id)):
        slug = f"{base}-{n}"
        n += 1
    return slug


def attach_photos(db: Db, rows: list[dict]) -> list[dict]:
    if not rows:
        return rows
    ids = [r["id"] for r in rows]
    photos = db.all(
        "SELECT id, property_id, url, alt, position FROM property_photos WHERE property_id = ANY(%s) ORDER BY position, id",
        (ids,),
    )
    by_prop: dict[int, list[dict]] = {}
    for ph in photos:
        by_prop.setdefault(ph["property_id"], []).append({"id": ph["id"], "url": ph["url"], "alt": ph["alt"]})
    for r in rows:
        r["photos"] = by_prop.get(r["id"], [])
        r["cover"] = r["photos"][0]["url"] if r["photos"] else None
    return rows


def list_properties(db: Db, only_published: bool) -> list[dict]:
    where = "WHERE p.published" if only_published else ""
    rows = db.all(f"SELECT {COLUMNS} FROM properties p {where} ORDER BY p.featured DESC, p.created_at DESC, p.id DESC")
    return attach_photos(db, rows)


def get_property(db: Db, *, slug: str | None = None, pid: int | None = None, only_published: bool = False) -> dict:
    cond = "p.slug = %s" if slug is not None else "p.id = %s"
    if only_published:
        cond += " AND p.published"
    row = db.one(f"SELECT {COLUMNS} FROM properties p WHERE {cond}", (slug if slug is not None else pid,))
    if not row:
        raise ApiError(404, "Imóvel não encontrado.")
    return attach_photos(db, [row])[0]


def _text(body: dict, key: str, limit: int, required: bool = False, label: str = "") -> str:
    value = str(body.get(key) or "").strip()
    if required and not value:
        raise ApiError(422, f"Preencha {label or key}.")
    if len(value) > limit:
        raise ApiError(422, f"{label or key} passou do limite de {limit} caracteres.")
    return value


def _small_int(body: dict, key: str, label: str) -> int | None:
    raw = body.get(key)
    if raw in (None, ""):
        return None
    try:
        value = int(raw)
    except (TypeError, ValueError):
        raise ApiError(422, f"{label} precisa ser um número inteiro.") from None
    if not 0 <= value <= 999:
        raise ApiError(422, f"{label} precisa estar entre 0 e 999.")
    return value


def clean_payload(body: dict) -> dict[str, Any]:
    stage = str(body.get("stage") or "venda")
    if stage not in STAGES:
        raise ApiError(422, "Situação inválida.")
    state = str(body.get("state") or "PE").upper()
    if state not in UFS:
        raise ApiError(422, "UF inválida.")

    price = body.get("price")
    if price in (None, ""):
        price_val = None
    else:
        try:
            price_val = Decimal(str(price).replace(".", "").replace(",", ".")) if isinstance(price, str) else Decimal(str(price))
        except InvalidOperation:
            raise ApiError(422, "Preço inválido. Use só números, ex.: 450000.") from None
        if price_val < 0 or price_val > Decimal("999999999999"):
            raise ApiError(422, "Preço fora do intervalo aceito.")

    features_raw = body.get("features") or []
    if isinstance(features_raw, str):
        features_raw = features_raw.splitlines()
    features = [str(f).strip()[:120] for f in features_raw if str(f).strip()][:40]

    return {
        "title": _text(body, "title", 160, True, "o nome do imóvel"),
        "summary": _text(body, "summary", 300, label="A frase de destaque"),
        "description": _text(body, "description", 8000, label="A descrição"),
        "stage": stage,
        "kind": _text(body, "kind", 30, label="O tipo") or "Apartamento",
        "city": _text(body, "city", 80, True, "a cidade"),
        "state": state,
        "neighborhood": _text(body, "neighborhood", 120, label="O bairro"),
        "developer": _text(body, "developer", 120, label="A construtora"),
        "price": price_val,
        "bedrooms": _text(body, "bedrooms", 20, label="Quartos"),
        "suites": _small_int(body, "suites", "Suítes"),
        "parking": _small_int(body, "parking", "Vagas"),
        "area": _text(body, "area", 40, label="A área"),
        "features": features,
        "legal": _text(body, "legal", 2000, label="O aviso legal"),
        "published": bool(body.get("published")),
        "featured": bool(body.get("featured")),
    }
