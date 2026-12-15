"""Envio de arquivos para o Vercel Blob (fotos dos imóveis).

Segue o protocolo da biblioteca oficial @vercel/blob (PUT em vercel.com/api/blob com
a versão da API e o id do armazenamento nos cabeçalhos). A versão antiga do código usava
blob.vercel-storage.com/<caminho>, que não aceita armazenamentos novos.
"""
from __future__ import annotations

import secrets
from urllib.parse import quote

import httpx

from .config import settings
from .http import ApiError

API_URL = "https://vercel.com/api/blob/"
API_VERSION = "13"  # a mesma da @vercel/blob atual
MAX_IMAGE_BYTES = 4 * 1024 * 1024


def image_kind(data: bytes) -> tuple[str, str] | None:
    """(extensão, content-type) pelos primeiros bytes; None se não for PNG, JPG ou WEBP."""
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png", "image/png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg", "image/jpeg"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp", "image/webp"
    return None


def store_id_from_token(token: str) -> str:
    """vercel_blob_rw_<storeId>_<segredo> -> <storeId> (igual à biblioteca oficial)."""
    parts = token.split("_")
    return parts[3] if len(parts) > 4 else ""


async def read_image(upload, field: str) -> tuple[bytes, str, str]:
    """Lê e valida a imagem enviada no formulário: até 4MB, PNG/JPG/WEBP de verdade."""
    if upload is None:
        raise ApiError(422, f'Envie um arquivo de imagem no campo "{field}".')
    data = await upload.read(MAX_IMAGE_BYTES + 1)
    if not data:
        raise ApiError(422, "O arquivo está vazio.")
    if len(data) > MAX_IMAGE_BYTES:
        raise ApiError(422, "Arquivo muito grande (máximo 4MB).")
    kind = image_kind(data)
    if not kind:
        raise ApiError(422, "Formato inválido. Use PNG, JPG ou WEBP.")
    return data, kind[0], kind[1]


def upload(folder: str, data: bytes, ext: str, content_type: str) -> str:
    """Salva no Blob (público) e devolve a URL https. O nome leva um sufixo aleatório."""
    token = settings.blob_token
    if not token:
        raise ApiError(500, "Armazenamento de arquivos (Vercel Blob) não configurado: defina BLOB_READ_WRITE_TOKEN.")
    pathname = f"{folder.strip('/')}/{secrets.token_hex(6)}.{ext}"
    try:
        resp = httpx.put(
            f"{API_URL}?pathname={quote(pathname, safe='')}",
            content=data,
            headers={
                "authorization": f"Bearer {token}",
                "x-api-version": API_VERSION,
                "x-vercel-blob-store-id": store_id_from_token(token),
                "x-vercel-blob-access": "public",
                "x-content-type": content_type,
                "x-add-random-suffix": "0",
                "x-content-length": str(len(data)),
            },
            timeout=30,
        )
    except httpx.HTTPError as exc:
        raise ApiError(502, f"Não foi possível falar com o armazenamento de arquivos ({type(exc).__name__}).") from exc
    if resp.status_code >= 300:
        detail = ""
        try:
            detail = str((resp.json().get("error") or {}).get("message") or "")[:160]
        except ValueError:
            detail = resp.text[:160]
        raise ApiError(502, f"O armazenamento recusou o arquivo (HTTP {resp.status_code}){': ' + detail if detail else ''}.")
    url = (resp.json() or {}).get("url")
    if not url:
        raise ApiError(502, "O armazenamento não devolveu o endereço do arquivo.")
    return url
