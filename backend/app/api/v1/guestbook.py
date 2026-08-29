"""Guestbook endpoints."""

from typing import Annotated, Optional
from uuid import UUID

from fastapi import APIRouter, Query, status

from app.api.deps import CurrentUser, GuestbookServiceDep, PaginationParams
from app.schemas.common import ApiErrorResponse
from app.schemas.guestbook import PaginatedGuestbookEntryResponse

router = APIRouter(tags=["guestbook"])


@router.get(
    "/guestbook-entries",
    response_model=PaginatedGuestbookEntryResponse,
    summary="Guestbook entries on a profile",
    responses={status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse}},
)
async def get_guestbook_entries(
    service: GuestbookServiceDep,
    current_user: CurrentUser,
    pagination: PaginationParams,
    user_id: Annotated[
        Optional[UUID],
        Query(description="Profile owner. Defaults to the caller."),
    ] = None,
) -> PaginatedGuestbookEntryResponse:
    entries, total = await service.get_guestbook_entries(
        user_id or current_user,
        page=pagination.page,
        page_size=pagination.page_size,
    )
    return PaginatedGuestbookEntryResponse.build(
        entries, total, pagination.page, pagination.page_size
    )
