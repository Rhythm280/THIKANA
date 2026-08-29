"""Application settings.

All configuration comes from the environment (optionally via a local `.env`
file, which is git-ignored). No credential ever has a hardcoded default: an
unset `DATABASE_URL` leaves the app importable but marks the database as
unconfigured, which the readiness probe reports and any database access raises
on explicitly.
"""

from functools import lru_cache
from typing import Any, List, Optional
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

from pydantic_settings import BaseSettings, SettingsConfigDict


# libpq connection parameters that asyncpg does not accept as keyword arguments.
# They are stripped from the URL and translated into connect_args where relevant.
_LIBPQ_ONLY_PARAMS = {
    "sslmode",
    "channel_binding",
    "target_session_attrs",
    "gssencmode",
    "options",
    "connect_timeout",
    "application_name",
}

# Supabase's connection pooler runs PgBouncer in transaction mode, which is
# incompatible with asyncpg's prepared statement cache.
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

    # Database — supplied via the DATABASE_URL environment variable only.
    DATABASE_URL: str = ""
    DATABASE_ECHO: bool = False
    DATABASE_POOL_SIZE: int = 10
    DATABASE_MAX_OVERFLOW: int = 20

    # Redis (reserved for Phase 5 realtime work; unused by the Phase 4 foundation)
    REDIS_URL: str = "redis://localhost:6379/0"

    # JWT — no default secret. Required whenever tokens are issued or verified.
    JWT_SECRET_KEY: str = ""
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Supabase Auth — used to verify access tokens presented to FastAPI.
    # SUPABASE_URL is the project URL (https://<ref>.supabase.co).
    # SUPABASE_JWT_SECRET is optional; when set, HS256 verification is tried
    # before JWKS. Never expose either value to browser code.
    SUPABASE_URL: str = ""
    SUPABASE_JWT_SECRET: str = ""

    # Auth boundary. Phase 4 defines the boundary; full login/registration flows
    # are Phase 5. DEV_AUTH_USER_ID lets local development resolve a current user
    # without a token — it is honoured ONLY when ENVIRONMENT == "development".
    DEV_AUTH_USER_ID: Optional[str] = None

    # CORS — comma-separated in .env (see .env.example)
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:3001,http://127.0.0.1:3000"

    # API
    API_V1_PREFIX: str = "/api/v1"
    API_BASE_URL: str = "http://localhost:8000"

    # Geocoding. The contract moves geocoding server-side (POST /api/v1/geocode);
    # known places are resolved from the database first and the upstream lookup
    # is only attempted when enabled and `httpx` is installed.
    GEOCODER_UPSTREAM_ENABLED: bool = True
    NOMINATIM_BASE_URL: str = "https://nominatim.openstreetmap.org"
    NOMINATIM_USER_AGENT: str = "thikana/0.1.0"
    NOMINATIM_TIMEOUT_SECONDS: float = 8.0

    # Geospatial defaults
    DEFAULT_NEARBY_RADIUS_KM: float = 10.0
    MAX_NEARBY_RADIUS_KM: float = 200.0

    # Pagination
    DEFAULT_PAGE_SIZE: int = 20
    MAX_PAGE_SIZE: int = 100

    # File Upload
    UPLOAD_DIR: str = "./uploads"
    MAX_FILE_SIZE: int = 10 * 1024 * 1024  # 10MB
    ALLOWED_MIME_TYPES: List[str] = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/heic",
        "image/heif",
    ]

    # WebSocket (reserved for Phase 5)
    WS_HEARTBEAT_INTERVAL: int = 30  # seconds

    # --- Derived helpers -------------------------------------------------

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
    def nominatim_search_url(self) -> str:
        return f"{self.NOMINATIM_BASE_URL.rstrip('/')}/search"

    @property
    def database_url_async(self) -> str:
        """DATABASE_URL normalised for SQLAlchemy's asyncpg dialect.

        Accepts the plain `postgresql://` form that Supabase hands out and
        rewrites it to `postgresql+asyncpg://`, dropping libpq-only query
        parameters that asyncpg rejects as keyword arguments.
        """
        raw = self.DATABASE_URL.strip()
        if not raw:
            return ""

        parts = urlsplit(raw)
        scheme = parts.scheme
        if scheme in {"postgres", "postgresql"}:
            scheme = "postgresql+asyncpg"
        elif scheme.startswith("postgresql+") and scheme != "postgresql+asyncpg":
            # Respect an explicitly requested driver rather than overriding it.
            pass

        kept = [(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True)
                if k.lower() not in _LIBPQ_ONLY_PARAMS]
        return urlunsplit((scheme, parts.netloc, parts.path, urlencode(kept), parts.fragment))

    @property
    def database_connect_args(self) -> dict[str, Any]:
        """Driver keyword arguments derived from the URL's libpq parameters."""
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
            # Supabase always terminates TLS; default to requiring it.
            args["ssl"] = "require"

        if self._is_pooled_host(parts.netloc):
            # PgBouncer transaction pooling cannot reuse prepared statements.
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
        """host:port/dbname with all credentials removed. Safe to log."""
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
