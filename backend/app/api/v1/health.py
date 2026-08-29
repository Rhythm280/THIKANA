"""Liveness and readiness probes.

`/health` never touches the database: it answers "is the process up?".
`/ready` reports database configuration, connectivity and the PostGIS
extension, and returns 503 when the API cannot serve traffic. Neither response
contains credentials — `settings.database_target` is host/port/dbname only.
"""

from fastapi import APIRouter, Response, status

from app.core.config import settings
from app.core.database import check_database_connection

router = APIRouter(tags=["health"])


@router.get("/health", summary="Liveness probe")
async def health() -> dict:
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
    }


@router.get("/ready", summary="Readiness probe (checks database and PostGIS)")
async def ready(response: Response) -> dict:
    database = await check_database_connection()
    ready_state = bool(database.get("connected")) and bool(database.get("postgis"))
    if not ready_state:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return {
        "status": "ready" if ready_state else "not_ready",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "database": database,
    }
