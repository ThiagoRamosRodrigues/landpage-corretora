"""Páginas públicas em HTML pronto (Google e prévia de link no WhatsApp leem sem JavaScript), sitemap e robots.

O React assume a tela depois, usando os dados embutidos em #initial-data. Os arquivos /static/app.js e
/static/app.css têm nome fixo (ver frontend/vite.config.ts) para o HTML daqui poder apontar para eles.
"""
from __future__ import annotations

import json
import logging
from html import escape as e
from typing import Any

from fastapi import APIRouter
from fastapi.responses import HTMLResponse, PlainTextResponse, Response

from ..config import settings
from ..db import open_db
from ..http import ApiError, respond, to_json_safe
from ..pages import in_area, page_links, public_page
from ..properties import get_property, list_properties
from .public import read_site

router = APIRouter()
log = logging.getLogger("crm.web")

CACHE = "public, max-age=0, s-maxage=60, stale-while-revalidate=600"
OG_IMAGE = "/seed/og-corretora-recife.jpg"
STAGES = {"lancamento": "Lançamento", "em_breve": "Em breve", "venda": "À venda", "pronto": "Pronto para morar",
          "aluguel": "Para alugar"}
HOME_TITLE = "Corretora de imóveis em Recife | {name}"
HOME_DESC = ("Apartamentos e lançamentos em Recife, da zona sul à zona norte, Região Metropolitana e litoral. "
             "Compra, aluguel e avaliação de imóveis direto com a corretora {name}.")


def absolute(url: str) -> str:
    return url if url.startswith("http") else settings.site_url + url


def json_script(data: Any) -> str:
    # "<" escapado: nenhum texto do banco consegue fechar a tag <script>.
    return json.dumps(to_json_safe(data), ensure_ascii=False).replace("<", "\\u003c")


def paragraphs(text: str) -> str:
    return "".join(f"<p>{e(p.strip())}</p>" for p in (text or "").split("\n\n") if p.strip())


def thumb(url: str) -> str:
    """Versão leve (800 px, webp) das fotos de /seed. Fotos enviadas pelo admin ficam como estão."""
    if url.startswith("/seed/") and url.endswith(".jpg"):
        return "/seed/p/" + url[len("/seed/"):-4] + ".webp"
    return url


def place(p: dict) -> str:
    return ", ".join(x for x in (p["neighborhood"], p["city"], p["state"]) if x)


def clip(text: str, limit: int = 158) -> str:
    text = " ".join(text.split())
    return text if len(text) <= limit else text[:limit].rsplit(" ", 1)[0].rstrip(",.;:") + "…"


def shell(*, title: str, desc: str, path: str, body: str = "", image: str = OG_IMAGE, ld: list | None = None,
          initial: dict | None = None, site: dict | None = None, preload: str | None = None, status: int = 200, index: bool = True) -> HTMLResponse:
    url = settings.site_url + path
    head = [f"<title>{e(title)}</title>", f'<meta name="description" content="{e(desc)}" />']
    if index:
        head.append(f'<link rel="canonical" href="{e(url)}" />')
    else:
        head.append('<meta name="robots" content="noindex" />')
    for key, value in (("og:type", "website"), ("og:locale", "pt_BR"), ("og:site_name", "Maria Tereza Imóveis"),
                       ("og:title", title), ("og:description", desc), ("og:url", url), ("og:image", absolute(image))):
        head.append(f'<meta property="{key}" content="{e(value)}" />')
    head.append('<meta name="twitter:card" content="summary_large_image" />')
    if site and site.get("google_verification"):
        head.append(f'<meta name="google-site-verification" content="{e(site["google_verification"])}" />')
    if preload:
        head.append(f'<link rel="preload" as="image" href="{e(preload)}" fetchpriority="high" />')
    if ld:
        head.append(f'<script type="application/ld+json">{json_script({"@context": "https://schema.org", "@graph": ld})}</script>')
    data = f'<script type="application/json" id="initial-data">{json_script(initial)}</script>' if initial else ""
    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<meta name="theme-color" content="#0d5b7a" />
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'" />
{chr(10).join(head)}
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="stylesheet" href="/static/app.css" />
<script type="module" src="/static/app.js"></script>
</head>
<body>
<div id="root">{body}</div>
{data}
</body>
</html>"""
    cache = CACHE if status == 200 else "no-store"
    return HTMLResponse(html, status_code=status, headers={"Cache-Control": cache})


# ---------- Pedaços de HTML (mesmas classes do React, para não piscar na troca) ----------

def header(site: dict) -> str:
    creci = f", CRECI {e(site['creci'])}" if site.get("creci") else ""
    return (f'<header class="site-header site-header--sky"><div class="wrap site-header__row"><a href="/" class="wordmark">'
            f'<span class="wordmark__name">{e(site["broker_name"])}</span>'
            f'<span class="wordmark__role">Corretora de imóveis{creci}</span></a></div></header>')


def footer() -> str:
    links = "".join(f'<li><a href="/{p["slug"]}">{e(p["nav"])}</a></li>' for p in page_links())
    return f'<footer class="site-footer"><div class="wrap"><ul class="footer-pages">{links}</ul></div></footer>'


def card(p: dict) -> str:
    img = f'<img src="{e(thumb(p["cover"]))}" alt="{e(p["title"])}, {e(place(p))}" loading="lazy" />' if p["cover"] else ""
    return (f'<article class="pcard"><a class="pcard__link" href="/imovel/{e(p["slug"])}"><div class="pcard__media">{img}</div>'
            f'<div class="pcard__body"><p class="pcard__place">{e(place(p))}</p><h3 class="pcard__title">{e(p["title"])}</h3>'
            f'<p class="pcard__specs">{e(p["summary"])}</p></div></a></article>')


def grid(rows: list[dict]) -> str:
    return f'<div class="grid">{"".join(card(p) for p in rows)}</div>'


# ---------- Dados estruturados ----------

def agent_ld(site: dict) -> dict:
    out = {
        "@type": "RealEstateAgent", "@id": settings.site_url + "/#corretora", "name": site["broker_name"],
        "description": "Corretora de imóveis e avaliadora imobiliária em Recife.", "url": settings.site_url + "/",
        "image": absolute(site.get("photo_url") or OG_IMAGE),
        "address": {"@type": "PostalAddress", "addressLocality": "Recife", "addressRegion": "PE", "addressCountry": "BR"},
        "areaServed": [{"@type": "City", "name": n} for n in ("Recife", "Olinda", "Paulista", "Tamandaré", "Maragogi")],
    }
    if site.get("email"):
        out["email"] = site["email"]
    if site.get("whatsapp"):
        out["telephone"] = "+" + site["whatsapp"]
    same = [f"https://instagram.com/{site['instagram']}"] if site.get("instagram") else []
    if str(site.get("facebook")).startswith("http"):
        same.append(site["facebook"])
    if site.get("website"):
        same.append(site["website"])
    if same:
        out["sameAs"] = same
    return out


def crumbs_ld(items: list[tuple[str, str]]) -> dict:
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i, "name": name, "item": settings.site_url + path}
        for i, (name, path) in enumerate(items, 1)]}


def property_ld(p: dict) -> dict:
    out = {
        "@type": "RealEstateListing", "name": p["title"], "description": clip(p["description"] or p["summary"], 400),
        "url": f"{settings.site_url}/imovel/{p['slug']}", "image": [absolute(ph["url"]) for ph in p["photos"][:8]],
        "datePosted": p["created_at"].date().isoformat(), "provider": {"@id": settings.site_url + "/#corretora"},
        "contentLocation": {"@type": "Place", "name": place(p), "address": {
            "@type": "PostalAddress", "addressLocality": p["city"], "addressRegion": p["state"], "addressCountry": "BR"}},
    }
    if p["price"] is not None:
        out["offers"] = {"@type": "Offer", "price": p["price"], "priceCurrency": "BRL"}
    return out


# ---------- Páginas ----------

def not_found(site: dict | None, path: str) -> HTMLResponse:
    body = '<main class="wrap notfound"><h1 class="section-title">Página não encontrada</h1><p><a href="/">Ver todos os imóveis</a></p></main>'
    return shell(title="Página não encontrada", desc="", path=path, body=body, status=404, index=False, site=site)


def home(site: dict, rows: list[dict]) -> HTMLResponse:
    name = site["broker_name"]
    creci = f" - CRECI {e(site['creci'])}" if site["creci"] else ""
    hero = next((p for p in rows if p["featured"] and p["cover"]), next((p for p in rows if p["cover"]), None))
    hero_html = (f'<a class="hero__feature" href="/imovel/{e(hero["slug"])}"><img src="{e(thumb(hero["cover"]))}" alt="{e(hero["title"])}, {e(place(hero))}" /></a>'
                 if hero else "")
    areas = "".join(f'<li><a href="/{p["slug"]}"><strong>{e(p["nav"])}</strong><span>{e(p["teaser"])}</span></a></li>'
                    for p in page_links())
    body = (f'{header(site)}<main><section class="hero"><div class="wrap hero__grid"><div class="hero__copy">'
            f'<h1 class="hero__title">{e(site["headline"])}</h1><p class="hero__lead">Sou corretora de imóveis em Recife. '
            f'Ajudo você a comprar, alugar ou avaliar um imóvel, do primeiro contato à escritura.</p></div>{hero_html}</div></section>'
            f'<section id="imoveis" class="catalog wrap"><h2 class="section-title">Imóveis disponíveis</h2>{grid(rows)}</section>'
            f'<section class="areas wrap"><h2 class="section-title">Onde e como eu atendo</h2><ul class="areas__list">{areas}</ul></section>'
            f'<section id="sobre" class="about wrap"><div class="about__photo"><img src="{e(thumb(site["photo_url"]))}" alt="{e(name)}, corretora de imóveis em Recife" loading="lazy" /></div><p class="about__name">{e(site["full_name"] or name)}{creci}</p><div class="about__text"><h2 class="section-title">Quem vai te atender</h2>'
            f'<div class="about__bio">{paragraphs(site["about"])}</div></div><div class="about__approach"><h3 class="about__h3">Minha maneira de trabalhar</h3>'
            f'<div class="about__bio">{paragraphs(site["approach"])}</div></div></section></main>{footer()}')
    return shell(title=HOME_TITLE.format(name=name), desc=HOME_DESC.format(name=name), path="/", body=body, site=site, preload=thumb(hero["cover"]) if hero else None,
                 ld=[agent_ld(site), {"@type": "WebSite", "name": f"{name} Imóveis", "url": settings.site_url + "/", "inLanguage": "pt-BR"}],
                 initial={"site": site, "properties": rows, "pages": page_links()})


def property_page(site: dict, p: dict, rows: list[dict]) -> HTMLResponse:
    path = f"/imovel/{p['slug']}"
    kind = p["kind"] + (f" de {p['bedrooms']} quartos" if p["bedrooms"].isdigit() and p["bedrooms"] != "1" else "")
    title = f"{p['title']}: {kind.lower()} em {p['city']}" + (f" ({p['neighborhood']})" if p["neighborhood"] else "")
    photo = f'<div class="mosaic mosaic--1"><img src="{e(p["cover"])}" alt="{e(p["title"])}, {e(place(p))}" /></div>' if p["cover"] else ""
    feats = "".join(f"<li>{e(f)}</li>" for f in p["features"])
    guides = "".join(f'<p class="guide-link"><a href="/{g["slug"]}">{e(g["nav"])}: como é a região</a></p>' for g in page_links() if in_area(g, p))
    others = [x for x in rows if x["id"] != p["id"]][:3]
    body = (f'{header(site)}<main class="detail"><div class="wrap"><nav class="crumbs"><a href="/">Imóveis</a> / {e(p["city"])}</nav>'
            f'<h1 class="detail__title">{e(p["title"])}</h1><p class="detail__place">{e(STAGES.get(p["stage"], ""))} em {e(place(p))}</p>{photo}'
            f'<article class="detail__main"><p class="detail__summary">{e(p["summary"])}</p><div class="detail__desc">{paragraphs(p["description"])}</div>'
            f'<h2 class="detail__h2">O que o imóvel oferece</h2><ul class="features">{feats}</ul>{guides}<p class="legal">{e(p["legal"])}</p></article></div>'
            f'<section class="more wrap"><h2 class="section-title">Outros imóveis</h2>{grid(others)}</section></main>{footer()}')
    return shell(title=title, desc=clip(f"{p['summary']} {p['description']}"), path=path, body=body, site=site,
                 image=p["cover"] or OG_IMAGE,
                 ld=[property_ld(p), agent_ld(site), crumbs_ld([("Imóveis", "/"), (p["title"], path)])],
                 initial={"site": site, "properties": rows, "property": p, "pages": page_links()})


def local_page(site: dict, page: dict, rows: list[dict]) -> HTMLResponse:
    path = "/" + page["slug"]
    sections = "".join(
        f'<section><h2 class="detail__h2">{e(s["h2"])}</h2>' + "".join(f"<h3>{e(t)}</h3><p>{e(x)}</p>" for t, x in s["items"]) + "</section>"
        for s in page["sections"])
    faq = "".join(f"<h3>{e(q)}</h3><p>{e(a)}</p>" for q, a in page["faq"])
    mine = [p for p in rows if in_area(page, p)] or rows[:3]
    body = (f'{header(site)}<main class="local"><div class="wrap"><nav class="crumbs"><a href="/">Início</a> / {e(page["nav"])}</nav>'
            f'<h1 class="detail__title">{e(page["h1"])}</h1><p class="hero__lead">{e(page["intro"])}</p>{sections}'
            f'<section><h2 class="detail__h2">Perguntas frequentes</h2>{faq}</section>{grid(mine)}</div></main>{footer()}')
    ld = [agent_ld(site), crumbs_ld([("Início", "/"), (page["nav"], path)]),
          {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}
                                              for q, a in page["faq"]]}]
    return shell(title=page["title"], desc=page["description"], path=path, body=body, site=site, ld=ld,
                 initial={"site": site, "properties": rows, "page": page, "pages": page_links()})


@router.get("/robots.txt")
def robots():
    return PlainTextResponse(f"User-agent: *\nAllow: /\n\nSitemap: {settings.site_url}/sitemap.xml\n")


@router.get("/sitemap.xml")
def sitemap():
    with open_db() as db:
        rows = list_properties(db, only_published=True)
    urls = [("/", max((p["updated_at"] for p in rows), default=None))]
    urls += [("/" + p["slug"], None) for p in page_links()]
    urls += [(f"/imovel/{p['slug']}", p["updated_at"]) for p in rows]
    items = "".join(f"<url><loc>{e(settings.site_url + u)}</loc>" + (f"<lastmod>{d.date().isoformat()}</lastmod>" if d else "") + "</url>"
                    for u, d in urls)
    xml = f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{items}</urlset>'
    return Response(xml, media_type="application/xml", headers={"Cache-Control": CACHE})


@router.api_route("/{path:path}", methods=["GET", "HEAD"])
def web(path: str):
    if path == "api" or path.startswith("api/"):
        return respond({"success": False, "error": f"Rota não encontrada: /{path}"}, 404)
    path = path.strip("/")
    try:
        with open_db() as db:
            site = read_site(db)
            if path == "":
                return home(site, list_properties(db, only_published=True))
            page = public_page(path)
            if page:
                return local_page(site, page, list_properties(db, only_published=True))
            if path.startswith("imovel/"):
                try:
                    prop = get_property(db, slug=path.removeprefix("imovel/"), only_published=True)
                except ApiError:
                    return not_found(site, "/" + path)
                return property_page(site, prop, list_properties(db, only_published=True))
            return not_found(site, "/" + path)
    except Exception:
        # Banco fora do ar: entrega a casca; o React tenta de novo e mostra o aviso. 503 = o Google volta depois.
        log.exception("[WEB] falha ao montar /%s", path)
        return shell(title=HOME_TITLE.format(name="Maria Tereza"), desc=HOME_DESC.format(name="Maria Tereza"),
                     path="/" + path, status=503)
