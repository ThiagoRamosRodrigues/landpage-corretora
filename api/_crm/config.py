"""Configuração lida das variáveis de ambiente (na Vercel: Settings > Environment Variables)."""
from __future__ import annotations

import os


def env(key: str, default: str = "") -> str:
    value = os.environ.get(key)
    return default if value is None or value.strip() == "" else value.strip()


def env_bool(key: str, default: bool = False) -> bool:
    value = os.environ.get(key)
    if value is None or value.strip() == "":
        return default
    return value.strip().lower() in ("1", "true", "yes", "on")


class Settings:
    @property
    def database_url(self) -> str:
        return env("DATABASE_URL") or env("POSTGRES_URL")

    @property
    def site_url(self) -> str:
        """Endereço oficial (canonical e sitemap). Com domínio próprio, defina SITE_URL."""
        host = env("VERCEL_PROJECT_PRODUCTION_URL", "landpage-corretora.vercel.app")
        return env("SITE_URL", f"https://{host}").rstrip("/")

    @property
    def local_tz(self) -> str:
        return env("APP_TIMEZONE", "America/Recife")

    @property
    def blob_token(self) -> str:
        return env("BLOB_READ_WRITE_TOKEN")

    @property
    def cookie_secure(self) -> bool:
        return env_bool("COOKIE_SECURE", True)

    # Primeiro acesso: se não houver nenhum usuário, este é criado na migração.
    @property
    def admin_email(self) -> str:
        return env("ADMIN_EMAIL")

    @property
    def admin_password(self) -> str:
        return env("ADMIN_PASSWORD")

    @property
    def admin_name(self) -> str:
        return env("ADMIN_NAME", "Maria Tereza")


settings = Settings()
