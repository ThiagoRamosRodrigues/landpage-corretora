"""Rotas do admin: imóveis, fotos e dados da corretora. Todas exigem login."""
from __future__ import annotations

import re

from fastapi import APIRouter, Depends, File, Request, UploadFile

from .. import blob
from ..auth import admin_auth
from ..db import Db, get_db
from ..http import ApiError, ok, ok_data, read_json
from ..properties import clean_payload, get_property, list_properties, slugify, unique_slug

router = APIRouter(prefix="/admin", dependencies=[Depends(admin_auth)])

MAX_PHOTOS = 40


@router.get("/properties")
def all_properties(db: Db = Depends(get_db)):
    return ok_data(list_properties(db, only_published=False))


@router.get("/properties/{pid}")
def one_property(pid: int, db: Db = Depends(get_db)):
    return ok_data(get_property(db, pid=pid))


@router.post("/properties")
async def create_property(request: Request, db: Db = Depends(get_db)):
    data = clean_payload(await read_json(request))
    data["slug"] = unique_slug(db, slugify(f"{data['title']} {data['city']}"))
    cols = ", ".join(data)
    marks = ", ".join(["%s"] * len(data))
    pid = db.scalar(f"INSERT INTO properties ({cols}) VALUES ({marks}) RETURNING id", tuple(data.values()))
    return ok_data(get_property(db, pid=pid), 201)


@router.put("/properties/{pid}")
async def update_property(pid: int, request: Request, db: Db = Depends(get_db)):
    current = get_property(db, pid=pid)
    data = clean_payload(await read_json(request))
    if data["title"] != current["title"] or data["city"] != current["city"]:
        data["slug"] = unique_slug(db, slugify(f"{data['title']} {data['city']}"), exclude_id=pid)
    sets = ", ".join(f"{k} = %s" for k in data)
    db.execute(
        f"UPDATE properties SET {sets}, updated_at = (now() AT TIME ZONE 'UTC') WHERE id = %s",
        (*data.values(), pid),
    )
    return ok_data(get_property(db, pid=pid))


@router.patch("/properties/{pid}/published")
async def toggle_published(pid: int, request: Request, db: Db = Depends(get_db)):
    body = await read_json(request)
    if not db.execute("UPDATE properties SET published = %s, updated_at = (now() AT TIME ZONE 'UTC') WHERE id = %s",
                      (bool(body.get("published")), pid)):
        raise ApiError(404, "Imóvel não encontrado.")
    return ok_data(get_property(db, pid=pid))


@router.delete("/properties/{pid}")
def delete_property(pid: int, db: Db = Depends(get_db)):
    if not db.execute("DELETE FROM properties WHERE id = %s", (pid,)):
        raise ApiError(404, "Imóvel não encontrado.")
    return ok(message="Imóvel excluído.")


@router.post("/properties/{pid}/photos")
async def add_photo(pid: int, photo: UploadFile | None = File(None), db: Db = Depends(get_db)):
    get_property(db, pid=pid)
    if (db.scalar("SELECT count(*) FROM property_photos WHERE property_id = %s", (pid,)) or 0) >= MAX_PHOTOS:
        raise ApiError(422, f"Cada imóvel aceita até {MAX_PHOTOS} fotos.")
    data, ext, ctype = await blob.read_image(photo, "photo")
    url = blob.upload(f"imoveis/{pid}", data, ext, ctype)
    pos = db.scalar("SELECT COALESCE(max(position), -1) + 1 FROM property_photos WHERE property_id = %s", (pid,))
    db.execute("INSERT INTO property_photos (property_id, url, position) VALUES (%s, %s, %s)", (pid, url, pos))
    return ok_data(get_property(db, pid=pid), 201)


@router.put("/properties/{pid}/photos/order")
async def reorder_photos(pid: int, request: Request, db: Db = Depends(get_db)):
    body = await read_json(request)
    ids = [int(i) for i in body.get("ids") or [] if str(i).isdigit()]
    with db.transaction():
        for pos, photo_id in enumerate(ids):
            db.execute("UPDATE property_photos SET position = %s WHERE id = %s AND property_id = %s", (pos, photo_id, pid))
    return ok_data(get_property(db, pid=pid))


@router.delete("/properties/{pid}/photos/{photo_id}")
def delete_photo(pid: int, photo_id: int, db: Db = Depends(get_db)):
    if not db.execute("DELETE FROM property_photos WHERE id = %s AND property_id = %s", (photo_id, pid)):
        raise ApiError(404, "Foto não encontrada.")
    return ok_data(get_property(db, pid=pid))


@router.get("/site")
def get_site(db: Db = Depends(get_db)):
    return ok_data(db.one("SELECT * FROM site_settings WHERE id = 1") or {})


@router.put("/site")
async def save_site(request: Request, db: Db = Depends(get_db)):
    b = await read_json(request)

    def text(key: str, limit: int) -> str:
        value = str(b.get(key) or "").strip()
        if len(value) > limit:
            raise ApiError(422, f"O campo {key} passou de {limit} caracteres.")
        return value

    whatsapp = re.sub(r"\D", "", str(b.get("whatsapp") or ""))
    if whatsapp and len(whatsapp) <= 11:
        whatsapp = "55" + whatsapp  # número brasileiro sem DDI
    if whatsapp and not 12 <= len(whatsapp) <= 13:
        raise ApiError(422, "WhatsApp inválido. Use DDD + número, ex.: 81 99999-9999.")
    instagram = text("instagram", 120).lstrip("@")
    instagram = re.sub(r"^https?://(www\.)?instagram\.com/", "", instagram).split("?")[0].strip("/")
    website = text("website", 255)
    if website and not re.match(r"^https?://", website, re.I):
        website = "https://" + website

    email = text("email", 190)
    if email and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise ApiError(422, "E-mail inválido.")
    # Aceita o código puro ou a tag <meta ... content="..."> inteira copiada do Search Console.
    verification = str(b.get("google_verification") or "").strip()
    tag = re.search(r'content="([^"]+)"', verification)
    verification = tag.group(1) if tag else verification
    if not re.fullmatch(r"[\w-]{0,120}", verification):
        raise ApiError(422, "Código do Google inválido. Cole a tag que o Search Console mostra.")

    db.execute(
        """UPDATE site_settings SET broker_name = %s, creci = %s, headline = %s, about = %s, whatsapp = %s,
                  instagram = %s, website = %s, email = %s, approach = %s,
                  google_verification = %s, facebook = %s, full_name = %s, updated_at = (now() AT TIME ZONE 'UTC') WHERE id = 1""",
        (text("broker_name", 120) or "Maria Tereza", text("creci", 40), text("headline", 200), text("about", 2000),
         whatsapp, instagram, website, email, text("approach", 2000), verification,
         text("facebook", 255), text("full_name", 160)),
    )
    return ok_data(db.one("SELECT * FROM site_settings WHERE id = 1"))


@router.post("/site/photo")
async def site_photo(photo: UploadFile | None = File(None), db: Db = Depends(get_db)):
    data, ext, ctype = await blob.read_image(photo, "photo")
    url = blob.upload("corretora", data, ext, ctype)
    db.execute("UPDATE site_settings SET photo_url = %s WHERE id = 1", (url,))
    return ok_data(db.one("SELECT * FROM site_settings WHERE id = 1"))
