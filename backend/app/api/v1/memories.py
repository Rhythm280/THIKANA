"""Memory endpoints for the profile page feeds."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Query, status

from app.api.deps import BoundsParam, CurrentUser, PaginationParams, ProfileServiceDep
from app.schemas.common import ApiErrorResponse
from app.schemas.memory import MemoryResponse, MemoryType, PaginatedMemoryResponse

router = APIRouter(tags=["memories"])


@router.get(
    "/memories",
    response_model=PaginatedMemoryResponse,
    summary="Memories on the caller's profile",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ApiErrorResponse},
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
    },
)
async def get_memories(
    service: ProfileServiceDep,
    current_user: CurrentUser,
    pagination: PaginationParams,
    bounds: BoundsParam,
    type: Annotated[
        MemoryType,
        Query(description="'shared' (posted by the owner) or 'guestbook' (by others)"),
    ] = "shared",
) -> PaginatedMemoryResponse:
    memories, total = await service.get_memories(
        type,
        owner_id=current_user,
        bounds=bounds,
        page=pagination.page,
        page_size=pagination.page_size,
    )
    return PaginatedMemoryResponse.build(
        memories, total, pagination.page, pagination.page_size
    )


@router.get(
    "/memories/{memory_id}",
    response_model=MemoryResponse,
    summary="Memory by id",
    responses={
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
        status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse},
    },
)
async def get_memory(
    memory_id: UUID,
    service: ProfileServiceDep,
    current_user: CurrentUser,
) -> MemoryResponse:
    return await service.get_memory_by_id(memory_id)
