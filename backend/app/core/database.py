"""Database engine and session lifecycle.

The engine is created lazily so the application (and the test suite) can be
imported without `DATABASE_URL` being set. Schema ownership belongs to Alembic —
this module never issues DDL.
"""

import logging
from typing import Any, AsyncGenerator, Optional

from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import settings
from app.core.exceptions import ConfigurationError
from app.models.base import Base

logger = logging.getLogger(__name__)

_engine: Optional[AsyncEngine] = None
_session_maker: Optional[async_sessionmaker[AsyncSession]] = None


def get_engine() -> AsyncEngine:
    """Return the process-wide async engine, creating it on first use."""
    global _engine
    if _engine is None:
        if not settings.is_database_configured:
            raise ConfigurationError(
                "DATABASE_URL is not set. Copy backend/.env.example to backend/.env "
                "and supply the PostgreSQL connection string."
            )

        kwargs: dict[str, Any] = {
            "echo": settings.DATABASE_ECHO,
            "pool_pre_ping": True,
            "connect_args": settings.database_connect_args,
        }
        if settings.database_is_pooled:
            # PgBouncer owns pooling; keep only a small client-side pool and do
            # not cache server-side statements.
            kwargs["pool_size"] = 5
            kwargs["max_overflow"] = 5
        else:
            kwargs["pool_size"] = settings.DATABASE_POOL_SIZE
            kwargs["max_overflow"] = settings.DATABASE_MAX_OVERFLOW

        # settings.database_target is credential-free by construction.
        logger.info("Creating database engine for %s", settings.database_target)
        _engine = create_async_engine(settings.database_url_async, **kwargs)
    return _engine


def get_session_maker() -> async_sessionmaker[AsyncSession]:
    global _session_maker
    if _session_maker is None:
        _session_maker = async_sessionmaker(
            get_engine(),
            class_=AsyncSession,
            expire_on_commit=False,
            autoflush=False,
        )
    return _session_maker


async def get_async_session() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency yielding a session that rolls back on failure."""
    session_maker = get_session_maker()
    async with session_maker() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise


async def check_database_connection() -> dict[str, Any]:
    """Probe connectivity for the readiness endpoint.

    Returns a credential-free status dict; never raises.
    """
    status: dict[str, Any] = {
        "configured": settings.is_database_configured,
        "target": settings.database_target,
        "connected": False,
        "postgis": False,
    }
    if not settings.is_database_configured:
        status["error"] = "DATABASE_URL is not set"
        return status

    try:
        engine = get_engine()
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
            status["connected"] = True
            result = await conn.execute(
                text("SELECT 1 FROM pg_extension WHERE extname = 'postgis'")
            )
            status["postgis"] = result.first() is not None
    except (SQLAlchemyError, OSError, ConfigurationError) as exc:
        # Log the class only. Driver messages can echo the DSN, password included.
        logger.warning("Database connectivity check failed: %s", type(exc).__name__)
        status["error"] = type(exc).__name__
    return status


async def close_db() -> None:
    """Dispose the engine on shutdown."""
    global _engine, _session_maker
    if _engine is not None:
        await _engine.dispose()
        _engine = None
    _session_maker = None


def reset_engine_for_testing() -> None:
    """Drop cached engine/session-maker references (tests only)."""
    global _engine, _session_maker
    _engine = None
    _session_maker = None


__all__ = [
    "Base",
    "get_engine",
    "get_session_maker",
    "get_async_session",
    "check_database_connection",
    "close_db",
    "reset_engine_for_testing",
]
