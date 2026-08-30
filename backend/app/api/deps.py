"""Dependency injection for the auth-only HTTP layer."""

from typing import Annotated, AsyncGenerator, Optional
from uuid import UUID

from fastapi import Depends, Header
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_async_session
from app.core.exceptions import UnauthorizedError
from app.core.supabase_jwt import verify_supabase_access_token

# --- Session ---------------------------------------------------------------


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async for session in get_async_session():
        yield session


DbSession = Annotated[AsyncSession, Depends(get_db)]


# --- Authentication --------------------------------------------------------


def _bearer_token(authorization: Optional[str]) -> Optional[str]:
    if not authorization:
        return None
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        return None
    return token.strip()


async def optional_canonical_user(
    authorization: Annotated[Optional[str], Header()] = None,
) -> Optional[UUID]:
    """Resolve the canonical user id from a verified Supabase access token."""
    token = _bearer_token(authorization)
    if token is None:
        return None

    token_data = await verify_supabase_access_token(token)
    return token_data.user_id if token_data is not None else None


async def require_canonical_user(
    user_id: Annotated[Optional[UUID], Depends(optional_canonical_user)],
) -> UUID:
    if user_id is None:
        raise UnauthorizedError("A valid Supabase access token is required.")
    return user_id


CanonicalUser = Annotated[UUID, Depends(require_canonical_user)]


__all__ = [
    "DbSession",
    "CanonicalUser",
    "optional_canonical_user",
    "require_canonical_user",
]
