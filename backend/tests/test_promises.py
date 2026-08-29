"""Promise board API behavior."""

from __future__ import annotations

import uuid

import pytest
from httpx import AsyncClient

DEV_USER_ID = uuid.UUID("00000000-0000-4000-8000-000000000001")
OTHER_USER_ID = uuid.UUID("00000000-0000-4000-8000-000000000099")


@pytest.mark.asyncio
async def test_list_promises_is_public(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", None)
    response = await client.get("/api/v1/promises")
    assert response.status_code == 200
    payload = response.json()
    assert "data" in payload
    assert isinstance(payload["data"], list)


@pytest.mark.asyncio
async def test_get_promise_by_id_is_public(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", None)
    listing = await client.get("/api/v1/promises")
    assert listing.status_code == 200
    data = listing.json()["data"]
    if not data:
        pytest.skip("No promises available in local test database.")

    promise_id = data[0]["id"]
    response = await client.get(f"/api/v1/promises/{promise_id}")
    assert response.status_code == 200
    assert response.json()["id"] == promise_id


@pytest.mark.asyncio
async def test_create_promise_requires_auth(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", None)
    response = await client.post(
        "/api/v1/promises",
        json={
            "title": "Unauthorized pin",
            "location": "Sambhar Lake, Rajasthan",
            "category": "tip",
            "description": "Should not be created without auth.",
        },
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_create_promise_with_dev_auth(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", str(DEV_USER_ID))
    response = await client.post(
        "/api/v1/promises",
        json={
            "title": "Test promise pin",
            "location": "Sambhar Lake, Rajasthan",
            "category": "tip",
            "description": "Created by bootstrap test user.",
        },
    )
    assert response.status_code == 201
    payload = response.json()
    assert payload["title"] == "Test promise pin"
    assert payload["author_id"] == str(DEV_USER_ID)
    assert isinstance(payload["latitude"], float)
    assert isinstance(payload["longitude"], float)

    delete_response = await client.delete(f"/api/v1/promises/{payload['id']}")
    assert delete_response.status_code == 204


@pytest.mark.asyncio
async def test_delete_promise_requires_auth(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", str(DEV_USER_ID))
    created = await client.post(
        "/api/v1/promises",
        json={
            "title": "Delete auth test",
            "location": "Sambhar Lake, Rajasthan",
            "category": "note",
            "description": "Temporary pin for delete auth test.",
        },
    )
    assert created.status_code == 201
    promise_id = created.json()["id"]

    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", None)
    response = await client.delete(f"/api/v1/promises/{promise_id}")
    assert response.status_code == 401

    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", str(DEV_USER_ID))
    cleanup = await client.delete(f"/api/v1/promises/{promise_id}")
    assert cleanup.status_code == 204


@pytest.mark.asyncio
async def test_delete_promise_forbidden_for_non_owner(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", str(DEV_USER_ID))
    created = await client.post(
        "/api/v1/promises",
        json={
            "title": "Ownership test",
            "location": "Sambhar Lake, Rajasthan",
            "category": "warning",
            "description": "Only the author should delete this.",
        },
    )
    assert created.status_code == 201
    promise_id = created.json()["id"]

    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", str(OTHER_USER_ID))
    response = await client.delete(f"/api/v1/promises/{promise_id}")
    assert response.status_code in {403, 404}

    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", str(DEV_USER_ID))
    cleanup = await client.delete(f"/api/v1/promises/{promise_id}")
    assert cleanup.status_code == 204


@pytest.mark.asyncio
async def test_list_promises_bounds_filter(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", None)
    response = await client.get(
        "/api/v1/promises",
        params={"bounds": "28.0,26.0,76.0,74.0"},
    )
    assert response.status_code == 200
    payload = response.json()
    for pin in payload["data"]:
        assert 26.0 <= pin["latitude"] <= 28.0
        assert 74.0 <= pin["longitude"] <= 76.0


@pytest.mark.asyncio
async def test_list_promises_invalid_bounds(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", None)
    response = await client.get(
        "/api/v1/promises",
        params={"bounds": "10,20,30"},
    )
    assert response.status_code == 400


@pytest.mark.asyncio
async def test_geocode_is_public(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", None)
    response = await client.post(
        "/api/v1/geocode",
        json={"location": "Sambhar Lake, Rajasthan"},
    )
    assert response.status_code in {200, 404}
