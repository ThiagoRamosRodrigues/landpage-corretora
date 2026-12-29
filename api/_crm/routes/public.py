"""Rotas públicas da landing: catálogo, página do imóvel e dados da corretora."""
from __future__ import annotations

from fastapi import APIRouter, Depends

from ..db import Db, get_db
from ..http import ApiError, ok_data
from ..pages import page_links, public_page
from ..properties import get_property, list_properties

router = APIRouter()

SETTINGS_PUBLIC = "broker_name, creci, headline, about, approach, email, whatsapp, instagram, facebook, full_name, website, photo_url, google_verification"


def read_site(db: Db) -> dict:
    return db.one(f"SELECT {SETTINGS_PUBLIC} FROM site_settings WHERE id = 1") or {}


@router.get("/site")
def site(db: Db = Depends(get_db)):
    return ok_data(read_site(db))


@router.get("/pages")
def pages():
    return ok_data(page_links())


@router.get("/pages/{slug}")
def page_detail(slug: str):
    page = public_page(slug)
    if not page:
        raise ApiError(404, "Página não encontrada.")
    return ok_data(page)


@router.get("/properties")
def properties(db: Db = Depends(get_db)):
    return ok_data(list_properties(db, only_published=True))


@router.get("/properties/{slug}")
def property_detail(slug: str, db: Db = Depends(get_db)):
    return ok_data(get_property(db, slug=slug, only_published=True))
