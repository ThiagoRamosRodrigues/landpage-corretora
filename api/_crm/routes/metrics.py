"""Medição de visitas e cliques de contato: totais por dia, sem cookie e sem dado pessoal."""
from __future__ import annotations

import re

from fastapi import APIRouter, Depends, Request
from fastapi.responses import Response

from ..auth import admin_auth
from ..config import settings
from ..db import Db, get_db
from ..http import ok_data, read_json
from ..pages import PAGES

router = APIRouter()

KINDS = {"visit", "view", "whatsapp", "email", "instagram"}
SOURCES = {"google_ads", "google", "instagram", "facebook", "whatsapp", "direto", "outros"}
BOTS = re.compile(r"bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit|curl|python", re.I)


@router.post("/hit")
async def hit(request: Request, db: Db = Depends(get_db)):
    """Sempre responde 204: a medição nunca atrapalha quem está visitando."""
    body = await read_json(request)
    kind, source, path = str(body.get("kind")), str(body.get("source")), str(body.get("path") or "")[:180]
    if kind in KINDS and source in SOURCES and not BOTS.search(request.headers.get("user-agent", "") or "bot"):
        slug = path.removeprefix("/imovel/")
        known = path == "/" or path[1:] in PAGES or (
            path.startswith("/imovel/") and db.scalar("SELECT 1 FROM properties WHERE slug = %s AND published", (slug,)))
        if known:
            db.execute(
                """INSERT INTO metrics_daily (day, kind, path, source, total)
                   VALUES ((now() AT TIME ZONE %s)::date, %s, %s, %s, 1)
                   ON CONFLICT (day, kind, path, source) DO UPDATE SET total = metrics_daily.total + 1""",
                (settings.local_tz, kind, path, source))
    return Response(status_code=204)


@router.get("/admin/metrics", dependencies=[Depends(admin_auth)])
def metrics(days: int = 30, db: Db = Depends(get_db)):
    days = days if days in (7, 30, 90) else 30
    since = "day > (now() AT TIME ZONE %s)::date - %s"
    params = (settings.local_tz, days)
    pivot = """COALESCE(sum(total) FILTER (WHERE kind = 'visit'), 0) AS visits,
               COALESCE(sum(total) FILTER (WHERE kind = 'view'), 0) AS views,
               COALESCE(sum(total) FILTER (WHERE kind = 'whatsapp'), 0) AS whatsapp,
               COALESCE(sum(total) FILTER (WHERE kind IN ('email', 'instagram')), 0) AS others"""
    pages = db.all(f"SELECT path, {pivot} FROM metrics_daily WHERE {since} GROUP BY path ORDER BY views DESC, path", params)
    titles = {f"/imovel/{r['slug']}": r["title"] for r in db.all("SELECT slug, title FROM properties")}
    for p in pages:
        page = PAGES.get(p["path"][1:])
        p["title"] = "Página inicial" if p["path"] == "/" else page["nav"] if page else titles.get(p["path"], p["path"])
    return ok_data({
        "days": days,
        "since": db.scalar("SELECT min(day) FROM metrics_daily"),
        "total": db.one(f"SELECT {pivot} FROM metrics_daily WHERE {since}", params),
        "sources": db.all(f"SELECT source, {pivot} FROM metrics_daily WHERE {since} GROUP BY source ORDER BY visits DESC, source", params),
        "pages": pages,
        "daily": db.all(f"SELECT day, {pivot} FROM metrics_daily WHERE {since} GROUP BY day ORDER BY day DESC", params),
    })
