"""FastAPI application factory and process lifecycle.

The app is importable without a configured database: the engine is created
lazily, so `create_app()` succeeds and `/api/v1/health` answers even when
`DATABASE_URL` is unset. `/api/v1/ready` is the endpoint that reports the real
persistence state.
"""

import logging
from contextlib import asynccontextmanager
from typing import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.database import check_database_connection, close_db
from app.core.error_handlers import register_exception_handlers
from app.core.logging import configure_logging

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    configure_logging()
    logger.info(
        "Starting %s %s (environment=%s)",
        settings.APP_NAME,
        settings.APP_VERSION,
        settings.ENVIRONMENT,
    )

    if settings.is_database_configured:
        # Probe once at startup for an early, credential-free signal. A failure
        # is logged, not fatal: /ready reports it and the app stays up.
        status = await check_database_connection()
        if status.get("connected"):
            logger.info(
                "Database reachable at %s (postgis=%s)",
                status.get("target"),
                status.get("postgis"),
            )
        else:
            logger.warning(
                "Database not reachable at %s (%s)",
                status.get("target"),
                status.get("error", "unknown"),
            )
    else:
        logger.warning(
            "DATABASE_URL is not set — data endpoints will return 500 until it is "
            "supplied. See backend/.env.example."
        )

    try:
        yield
    finally:
        await close_db()
        logger.info("Shutdown complete")


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        debug=settings.DEBUG,
        lifespan=lifespan,
        docs_url="/docs" if settings.is_development else None,
        redoc_url="/redoc" if settings.is_development else None,
        openapi_url="/openapi.json" if settings.is_development else None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    # Uniform `{"error": {code, message, details}}` envelope for every failure.
    register_exception_handlers(app)

    app.include_router(api_router, prefix=settings.API_V1_PREFIX)
    return app


app = create_app()
