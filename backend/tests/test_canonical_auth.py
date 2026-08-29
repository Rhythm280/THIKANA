"""Tests for canonical identity authentication."""

from uuid import uuid4

import pytest

from app.api.deps import optional_canonical_user
from app.core.security import create_token_for_user


@pytest.mark.asyncio
async def test_optional_canonical_user_returns_none_without_header() -> None:
    assert await optional_canonical_user(authorization=None) is None


@pytest.mark.asyncio
async def test_optional_canonical_user_rejects_legacy_jwt(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", str(uuid4()))
    legacy_token = create_token_for_user(uuid4())
    assert await optional_canonical_user(authorization=f"Bearer {legacy_token}") is None


@pytest.mark.asyncio
async def test_optional_canonical_user_uses_dev_auth_without_bearer(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    dev_id = uuid4()
    monkeypatch.setattr("app.api.deps.settings.is_development", True)
    monkeypatch.setattr("app.api.deps.settings.DEV_AUTH_USER_ID", str(dev_id))
    assert await optional_canonical_user(authorization=None) == dev_id
