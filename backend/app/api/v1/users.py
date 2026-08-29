"""User profile endpoints.

`/users/me` is the only way to read or write the caller's own profile: there is
no user id in the path or body, so a client cannot address another account.
"""

from uuid import UUID

from fastapi import APIRouter, status

from app.api.deps import CurrentUser, UserServiceDep
from app.schemas.common import ApiErrorResponse
from app.schemas.traveler import (
    TravelerProfileResponse,
    TravelerUpdateRequest,
    UserProfileResponse,
)

router = APIRouter(tags=["users"])


@router.get(
    "/users/me",
    response_model=TravelerProfileResponse,
    summary="Current user's profile",
    responses={
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
        status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse},
    },
)
async def get_current_user_profile(
    service: UserServiceDep,
    current_user: CurrentUser,
) -> TravelerProfileResponse:
    return await service.get_current_user_profile(current_user)


@router.patch(
    "/users/me",
    response_model=TravelerProfileResponse,
    summary="Update the current user's profile",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ApiErrorResponse},
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
        status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse},
    },
)
async def update_current_user_profile(
    payload: TravelerUpdateRequest,
    service: UserServiceDep,
    current_user: CurrentUser,
) -> TravelerProfileResponse:
    return await service.update_profile(current_user, payload)


@router.get(
    "/users/{user_id}",
    response_model=UserProfileResponse,
    summary="Public profile by id",
    responses={status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse}},
)
async def get_user(user_id: UUID, service: UserServiceDep) -> UserProfileResponse:
    """Public projection — no coordinates, no timestamps, active accounts only."""
    return await service.get_user_by_id(user_id)
