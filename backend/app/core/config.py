"""Application settings.

All configuration comes from the environment (optionally via a local `.env`
file, which is git-ignored). No credential ever has a hardcoded default.
"""

from functools import lru_cache
from typing import Any, List
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from pydantic_settings import BaseSettings, SettingsConfigDict

_LIBPQ_ONLY_PARAMS = {
    "sslmode",
    "channel_binding",
    "target_session_attrs",
    "gssencmode",
    "options",
    "connect_timeout",
    "application_name",
}

_POOLER_HOST_MARKERS = ("pooler.supabase.com", "pgbouncer")


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # App
    APP_NAME: str = "THIKANA API"
    APP_VERSION: str = "0.1.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # Database
    DATABASE_URL: str = ""
    DATABASE_ECHO: bool = False
    DATABASE_POOL_SIZE: int = 10
    DATABASE_MAX_OVERFLOW: int = 20

    # Supabase Auth — used to verify access tokens presented to FastAPI.
    SUPABASE_URL: str = ""
    SUPABASE_JWT_SECRET: str = ""

    # CORS — comma-separated in .env (see .env.example)
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:3001,http://127.0.0.1:3000"

    # API
    API_V1_PREFIX: str = "/api/v1"

    @property
    def is_development(self) -> bool:
        return self.ENVIRONMENT.lower() in {"development", "dev", "local"}

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def is_database_configured(self) -> bool:
        return bool(self.DATABASE_URL.strip())

    @property
    def database_url_async(self) -> str:
        raw = self.DATABASE_URL.strip()
        if not raw:
            return ""

        parts = urlsplit(raw)
        scheme = parts.scheme
        if scheme in {"postgres", "postgresql"}:
            scheme = "postgresql+asyncpg"
        elif scheme.startswith("postgresql+") and scheme != "postgresql+asyncpg":
            pass

        kept = [
            (k, v)
            for k, v in parse_qsl(parts.query, keep_blank_values=True)
            if k.lower() not in _LIBPQ_ONLY_PARAMS
        ]
        return urlunsplit((scheme, parts.netloc, parts.path, urlencode(kept), parts.fragment))

    @property
    def database_connect_args(self) -> dict[str, Any]:
        raw = self.DATABASE_URL.strip()
        if not raw:
            return {}

        parts = urlsplit(raw)
        query = {k.lower(): v for k, v in parse_qsl(parts.query, keep_blank_values=True)}
        args: dict[str, Any] = {}

        sslmode = query.get("sslmode", "").lower()
        if sslmode in {"require", "verify-ca", "verify-full"}:
            args["ssl"] = "require"
        elif sslmode in {"disable", "allow", "prefer"}:
            pass
        elif self._is_pooled_host(parts.netloc) or ".supabase." in (parts.hostname or ""):
            args["ssl"] = "require"

        if self._is_pooled_host(parts.netloc):
            args["prepared_statement_cache_size"] = 0
            args["statement_cache_size"] = 0

        return args

    @property
    def database_is_pooled(self) -> bool:
        return self._is_pooled_host(urlsplit(self.DATABASE_URL.strip()).netloc)

    @staticmethod
    def _is_pooled_host(netloc: str) -> bool:
        host = netloc.rsplit("@", 1)[-1].lower()
        return any(marker in host for marker in _POOLER_HOST_MARKERS)

    @property
    def database_target(self) -> str:
        raw = self.DATABASE_URL.strip()
        if not raw:
            return "unconfigured"
        parts = urlsplit(raw)
        host = parts.hostname or "unknown-host"
        port = f":{parts.port}" if parts.port else ""
        database = parts.path.lstrip("/") or "unknown-db"
        return f"{host}{port}/{database}"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
