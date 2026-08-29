"""Minimal backend bootstrap verification suite."""

from __future__ import annotations

import uuid

import pytest
from httpx import AsyncClient

from app.core.database import check_database_connection
from app.main import app

DEV_USER_ID = uuid.UUID("00000000-0000-4000-8000-000000000001")


def test_app_imports_successfully() -> None:
    assert app.title == "THIKANA API"
    assert app.version == "0.1.0"


@pytest.mark.asyncio
async def test_health_endpoint(client: AsyncClient) -> None:
    response = await client.get("/api/v1/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["app"] == "THIKANA API"


@pytest.mark.asyncio
async def test_readiness_endpoint(client: AsyncClient) -> None:
    response = await client.get("/api/v1/ready")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ready"
    assert payload["database"]["connected"] is True
    assert payload["database"]["postgis"] is True


@pytest.mark.asyncio
async def test_database_connectivity_probe() -> None:
    status = await check_database_connection()
    assert status["configured"] is True
    assert status["connected"] is True
    assert status["postgis"] is True

    version = await _postgis_version()
    assert version is not None
    assert "3." in version


async def _postgis_version() -> str | None:
    from sqlalchemy import text

    from app.core.database import get_async_session

    async for session in get_async_session():
        return await session.scalar(text("SELECT PostGIS_Version()"))
    return None


@pytest.mark.asyncio
async def test_public_experiences_list(client: AsyncClient) -> None:
    response = await client.get("/api/v1/experiences")
    assert response.status_code == 200
    payload = response.json()
    assert "data" in payload
    assert isinstance(payload["data"], list)


@pytest.mark.asyncio
async def test_public_experiences_featured(client: AsyncClient) -> None:
    response = await client.get("/api/v1/experiences/featured")
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_protected_endpoint_rejects_unauthenticated(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", None)
    response = await client.get("/api/v1/users/me")
    assert response.status_code == 401
    payload = response.json()
    assert payload["error"]["code"] == "UNAUTHORIZED"


@pytest.mark.asyncio
async def test_protected_endpoint_with_dev_auth(client: AsyncClient) -> None:
    response = await client.get("/api/v1/users/me")
    assert response.status_code == 200
    payload = response.json()
    assert payload["id"] == str(DEV_USER_ID)
    assert payload["name"] == "Dev Traveler"


@pytest.mark.asyncio
async def test_nearby_travelers_with_dev_auth(client: AsyncClient) -> None:
    response = await client.get(
        "/api/v1/travelers/nearby",
        params={"lat": 32.25, "lng": 78.03, "radius_km": 10},
    )
    assert response.status_code == 200
    payload = response.json()
    assert "data" in payload
    assert isinstance(payload["data"], list)
