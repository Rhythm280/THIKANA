"""Tests for canonical Supabase identity authentication."""

import pytest

from app.api.deps import optional_canonical_user


@pytest.mark.asyncio
async def test_optional_canonical_user_returns_none_without_header() -> None:
    assert await optional_canonical_user(authorization=None) is None


@pytest.mark.asyncio
async def test_optional_canonical_user_rejects_invalid_bearer() -> None:
    assert await optional_canonical_user(authorization="Bearer not-a-real-token") is None


def test_supabase_token_payload_parsing() -> None:
    from uuid import uuid4

    from app.core.supabase_jwt import _payload_to_token_data

    user_id = uuid4()
    token_data = _payload_to_token_data({"sub": str(user_id), "exp": 9999999999})
    assert token_data is not None
    assert token_data.user_id == user_id
