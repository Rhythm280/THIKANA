"""Dependency injection for the HTTP layer.

This is the only module that knows how to build concrete repositories and
services. Routers depend on the *interfaces* (`app.services`), so swapping the
persistence implementation means changing this file and nothing else.

Authentication boundary
-----------------------
`require_current_user` resolves the caller from a `Bearer` token. Phase 4 defines
the boundary and enforces it; issuing tokens (login/registration) is Phase 5.
For local development, `DEV_AUTH_USER_ID` may stand in for a token — honoured
**only** when `ENVIRONMENT` is a development value, so it can never weaken a
deployed environment.
"""

from dataclasses import dataclass
from typing import Annotated, AsyncGenerator, Optional
from uuid import UUID

from fastapi import Depends, Header, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_async_session
from app.core.exceptions import UnauthorizedError, ValidationError
from app.core.geo import BoundingBox, parse_bounds
from app.core.security import decode_token
from app.core.supabase_jwt import verify_supabase_access_token
from app.repositories import (
    ExperienceRepository,
    GeocodeRepository,
    GuestbookRepository,
    MemoryRepository,
    MessageRepository,
    PromiseRepository,
    TravelerRepository,
    UserRepository,
)
from app.repositories.experience_repository import PostgresExperienceRepository
from app.repositories.geocode_repository import PostgresGeocodeRepository
from app.repositories.guestbook_repository import PostgresGuestbookRepository
from app.repositories.memory_repository import PostgresMemoryRepository
from app.repositories.message_repository import PostgresMessageRepository
from app.repositories.promise_repository import PostgresPromiseRepository
from app.repositories.traveler_repository import PostgresTravelerRepository
from app.repositories.user_repository import PostgresUserRepository
from app.services import (
    ExperienceService,
    ExploreService,
    GeocodeService,
    GuestbookService,
    ProfileService,
    PromiseService,
    UserService,
)
from app.services.experience_service import ExperienceServiceImpl
from app.services.explore_service import ExploreServiceImpl
from app.services.geocode_service import GeocodeServiceImpl
from app.services.guestbook_service import GuestbookServiceImpl
from app.services.profile_service import ProfileServiceImpl
from app.services.promise_service import PromiseServiceImpl
from app.services.user_service import UserServiceImpl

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
    """Resolve the canonical user id from a verified Supabase access token.

    Canonical production paths accept Supabase JWTs only. When no Bearer token
    is present, development may fall back to ``DEV_AUTH_USER_ID`` for tests.
    Legacy custom application JWTs are intentionally not accepted here.
    """
    token = _bearer_token(authorization)
    if token is not None:
        token_data = await verify_supabase_access_token(token)
        return token_data.user_id if token_data is not None else None

    if settings.is_development and settings.DEV_AUTH_USER_ID:
        try:
            return UUID(settings.DEV_AUTH_USER_ID)
        except ValueError:
            return None
    return None


async def require_canonical_user(
    user_id: Annotated[Optional[UUID], Depends(optional_canonical_user)],
) -> UUID:
    if user_id is None:
        raise UnauthorizedError("A valid Supabase access token is required.")
    return user_id


CanonicalUser = Annotated[UUID, Depends(require_canonical_user)]
CurrentSupabaseUser = CanonicalUser


async def optional_supabase_user(
    authorization: Annotated[Optional[str], Header()] = None,
) -> Optional[UUID]:
    """Resolve the caller from a Supabase access token when present."""
    return await optional_canonical_user(authorization)


async def require_supabase_user(
    user_id: Annotated[Optional[UUID], Depends(optional_supabase_user)],
) -> UUID:
    if user_id is None:
        raise UnauthorizedError("A valid Supabase access token is required.")
    return user_id


async def optional_current_user(
    authorization: Annotated[Optional[str], Header()] = None,
) -> Optional[UUID]:
    """The caller's id when a valid token is present, otherwise None."""
    token = _bearer_token(authorization)
    if token is not None:
        token_data = decode_token(token)
        return token_data.user_id if token_data is not None else None

    if settings.is_development and settings.DEV_AUTH_USER_ID:
        try:
            return UUID(settings.DEV_AUTH_USER_ID)
        except ValueError:
            return None
    return None


async def require_current_user(
    user_id: Annotated[Optional[UUID], Depends(optional_current_user)],
) -> UUID:
    if user_id is None:
        raise UnauthorizedError("Authentication is required for this endpoint.")
    return user_id


CurrentUser = Annotated[UUID, Depends(require_current_user)]
OptionalUser = Annotated[Optional[UUID], Depends(optional_current_user)]


# --- Query parameter helpers ----------------------------------------------


@dataclass(frozen=True)
class Pagination:
    page: int
    page_size: int

    @property
    def offset(self) -> int:
        return (self.page - 1) * self.page_size


async def pagination_params(
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[Optional[int], Query(ge=1)] = None,
) -> Pagination:
    size = settings.DEFAULT_PAGE_SIZE if page_size is None else page_size
    if size > settings.MAX_PAGE_SIZE:
        raise ValidationError(
            "page_size exceeds the maximum allowed value.",
            details={"max_page_size": settings.MAX_PAGE_SIZE},
        )
    return Pagination(page=page, page_size=size)


PaginationParams = Annotated[Pagination, Depends(pagination_params)]


async def bounds_param(
    bounds: Annotated[
        Optional[str],
        Query(description='Map viewport as "north,south,east,west"'),
    ] = None,
) -> Optional[BoundingBox]:
    return parse_bounds(bounds)


BoundsParam = Annotated[Optional[BoundingBox], Depends(bounds_param)]


# --- Repositories ----------------------------------------------------------


def get_traveler_repository(session: DbSession) -> TravelerRepository:
    return PostgresTravelerRepository(session)


def get_message_repository(session: DbSession) -> MessageRepository:
    return PostgresMessageRepository(session)


def get_memory_repository(session: DbSession) -> MemoryRepository:
    return PostgresMemoryRepository(session)


def get_promise_repository(session: DbSession) -> PromiseRepository:
    return PostgresPromiseRepository(session)


def get_experience_repository(session: DbSession) -> ExperienceRepository:
    return PostgresExperienceRepository(session)


def get_user_repository(session: DbSession) -> UserRepository:
    return PostgresUserRepository(session)


def get_guestbook_repository(session: DbSession) -> GuestbookRepository:
    return PostgresGuestbookRepository(session)


def get_geocode_repository(session: DbSession) -> GeocodeRepository:
    return PostgresGeocodeRepository(session)


# --- Services --------------------------------------------------------------


def get_explore_service(
    traveler_repo: Annotated[TravelerRepository, Depends(get_traveler_repository)],
    message_repo: Annotated[MessageRepository, Depends(get_message_repository)],
) -> ExploreService:
    return ExploreServiceImpl(traveler_repo, message_repo)


def get_profile_service(
    user_repo: Annotated[UserRepository, Depends(get_user_repository)],
    memory_repo: Annotated[MemoryRepository, Depends(get_memory_repository)],
) -> ProfileService:
    return ProfileServiceImpl(user_repo, memory_repo)


def get_geocode_service(
    geocode_repo: Annotated[GeocodeRepository, Depends(get_geocode_repository)],
) -> GeocodeService:
    return GeocodeServiceImpl(geocode_repo)


def get_promise_service(
    promise_repo: Annotated[PromiseRepository, Depends(get_promise_repository)],
    user_repo: Annotated[UserRepository, Depends(get_user_repository)],
    geocode_service: Annotated[GeocodeService, Depends(get_geocode_service)],
) -> PromiseService:
    return PromiseServiceImpl(promise_repo, user_repo, geocode_service)


def get_experience_service(
    experience_repo: Annotated[
        ExperienceRepository, Depends(get_experience_repository)
    ],
) -> ExperienceService:
    return ExperienceServiceImpl(experience_repo)


def get_user_service(
    user_repo: Annotated[UserRepository, Depends(get_user_repository)],
) -> UserService:
    return UserServiceImpl(user_repo)


def get_guestbook_service(
    guestbook_repo: Annotated[GuestbookRepository, Depends(get_guestbook_repository)],
) -> GuestbookService:
    return GuestbookServiceImpl(guestbook_repo)


ExploreServiceDep = Annotated[ExploreService, Depends(get_explore_service)]
ProfileServiceDep = Annotated[ProfileService, Depends(get_profile_service)]
PromiseServiceDep = Annotated[PromiseService, Depends(get_promise_service)]
ExperienceServiceDep = Annotated[ExperienceService, Depends(get_experience_service)]
UserServiceDep = Annotated[UserService, Depends(get_user_service)]
GuestbookServiceDep = Annotated[GuestbookService, Depends(get_guestbook_service)]
GeocodeServiceDep = Annotated[GeocodeService, Depends(get_geocode_service)]


__all__ = [
    "DbSession",
    "CanonicalUser",
    "CurrentUser",
    "CurrentSupabaseUser",
    "OptionalUser",
    "Pagination",
    "PaginationParams",
    "BoundsParam",
    "ExploreServiceDep",
    "ProfileServiceDep",
    "PromiseServiceDep",
    "ExperienceServiceDep",
    "UserServiceDep",
    "GuestbookServiceDep",
    "GeocodeServiceDep",
    "optional_current_user",
    "require_current_user",
    "optional_canonical_user",
    "require_canonical_user",
    "optional_supabase_user",
    "require_supabase_user",
]
