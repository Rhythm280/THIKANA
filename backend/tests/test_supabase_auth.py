"""Tests for the Supabase Auth API boundary."""

from uuid import uuid4

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.mark.asyncio
async def test_auth_me_requires_token() -> None:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/auth/me")

    assert response.status_code == 401


@pytest.mark.asyncio
async def test_auth_me_rejects_invalid_token() -> None:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": "Bearer not-a-real-token"},
        )

    assert response.status_code == 401


@pytest.mark.asyncio
async def test_optional_supabase_user_returns_none_without_header() -> None:
    from app.api.deps import optional_supabase_user

    assert await optional_supabase_user(authorization=None) is None


def test_supabase_token_payload_parsing() -> None:
    from app.core.supabase_jwt import _payload_to_token_data

    user_id = uuid4()
    token_data = _payload_to_token_data({"sub": str(user_id), "exp": 9999999999})
    assert token_data is not None
    assert token_data.user_id == user_id
