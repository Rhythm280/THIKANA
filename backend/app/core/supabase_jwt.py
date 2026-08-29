"""Verify Supabase-issued access tokens.

FastAPI does not issue application JWTs. Callers present a Supabase access
token; this module validates signature and standard claims, then returns the
authenticated user's UUID from the `sub` claim.
"""

from __future__ import annotations

import time
from dataclasses import dataclass
from typing import Any, Optional
from uuid import UUID

import httpx
from jose import JWTError, jwt

from app.core.config import settings
from app.core.exceptions import ConfigurationError

_JWKS_CACHE: dict[str, Any] | None = None
_JWKS_FETCHED_AT: float = 0.0
_JWKS_TTL_SECONDS = 3600


@dataclass(frozen=True)
class SupabaseTokenData:
    user_id: UUID
    exp: int


def _require_supabase_url() -> str:
    url = (settings.SUPABASE_URL or "").strip().rstrip("/")
    if not url:
        raise ConfigurationError(
            "SUPABASE_URL is not set. Supply it before verifying Supabase tokens."
        )
    return url


def _issuer() -> str:
    return f"{_require_supabase_url()}/auth/v1"


async def _get_jwks() -> dict[str, Any]:
    global _JWKS_CACHE, _JWKS_FETCHED_AT

    now = time.time()
    if _JWKS_CACHE is not None and now - _JWKS_FETCHED_AT < _JWKS_TTL_SECONDS:
        return _JWKS_CACHE

    jwks_url = f"{_issuer()}/.well-known/jwks.json"
    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(jwks_url)
        response.raise_for_status()
        _JWKS_CACHE = response.json()
        _JWKS_FETCHED_AT = now
        return _JWKS_CACHE


def _decode_with_hs256(token: str) -> Optional[SupabaseTokenData]:
    secret = (settings.SUPABASE_JWT_SECRET or "").strip()
    if not secret:
        return None

    try:
        payload = jwt.decode(
            token,
            secret,
            algorithms=["HS256"],
            audience="authenticated",
            issuer=_issuer(),
            options={"verify_aud": True},
        )
    except JWTError:
        return None

    return _payload_to_token_data(payload)


async def _decode_with_jwks(token: str) -> Optional[SupabaseTokenData]:
    try:
        header = jwt.get_unverified_header(token)
    except JWTError:
        return None

    kid = header.get("kid")
    if not kid:
        return None

    jwks = await _get_jwks()
    keys = jwks.get("keys", [])
    matching = next((key for key in keys if key.get("kid") == kid), None)
    if matching is None:
        return None

    try:
        payload = jwt.decode(
            token,
            matching,
            algorithms=[matching.get("alg", "RS256")],
            audience="authenticated",
            issuer=_issuer(),
            options={"verify_aud": True},
        )
    except JWTError:
        return None

    return _payload_to_token_data(payload)


def _payload_to_token_data(payload: dict[str, Any]) -> Optional[SupabaseTokenData]:
    subject = payload.get("sub")
    expires_at = payload.get("exp")
    if subject is None or expires_at is None:
        return None
    try:
        user_id = UUID(str(subject))
    except (ValueError, AttributeError):
        return None
    return SupabaseTokenData(user_id=user_id, exp=int(expires_at))


async def verify_supabase_access_token(token: str) -> Optional[SupabaseTokenData]:
    """Return token data when the Supabase access token is valid."""
    hs256_result = _decode_with_hs256(token)
    if hs256_result is not None:
        return hs256_result

    try:
        return await _decode_with_jwks(token)
    except (httpx.HTTPError, ConfigurationError):
        return None


__all__ = ["SupabaseTokenData", "verify_supabase_access_token"]
