"""Rotas públicas da landing: catálogo, página do imóvel e dados da corretora."""
from __future__ import annotations

from fastapi import APIRouter, Depends

from ..db import Db, get_db
from ..http import ok_data
from ..properties import get_property, list_properties

router = APIRouter()

SETTINGS_PUBLIC = "broker_name, creci, headline, about, whatsapp, instagram, website, photo_url"


@router.get("/site")
def site(db: Db = Depends(get_db)):
    return ok_data(db.one(f"SELECT {SETTINGS_PUBLIC} FROM site_settings WHERE id = 1") or {})


@router.get("/properties")
def properties(db: Db = Depends(get_db)):
    return ok_data(list_properties(db, only_published=True))


@router.get("/properties/{slug}")
def property_detail(slug: str, db: Db = Depends(get_db)):
    return ok_data(get_property(db, slug=slug, only_published=True))
