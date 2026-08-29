"""Promise board endpoints. Deletion is restricted to the pin's author."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Query, Response, status

from app.api.deps import (
    BoundsParam,
    CurrentUser,
    PaginationParams,
    PromiseServiceDep,
)
from app.schemas.common import ApiErrorResponse
from app.schemas.promise import (
    PaginatedPromiseResponse,
    PromiseCreateRequest,
    PromiseFilter,
    PromiseResponse,
)

router = APIRouter(tags=["promises"])


@router.get(
    "/promises",
    response_model=PaginatedPromiseResponse,
    summary="List promises, optionally filtered by category and map bounds",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ApiErrorResponse},
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
    },
)
async def list_promises(
    service: PromiseServiceDep,
    current_user: CurrentUser,
    pagination: PaginationParams,
    bounds: BoundsParam,
    filter: Annotated[
        PromiseFilter, Query(description="Category filter, or 'all'")
    ] = "all",
) -> PaginatedPromiseResponse:
    promises, total = await service.get_all_pins(
        category_filter=filter,
        bounds=bounds,
        page=pagination.page,
        page_size=pagination.page_size,
    )
    return PaginatedPromiseResponse.build(
        promises, total, pagination.page, pagination.page_size
    )


@router.post(
    "/promises",
    response_model=PromiseResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a promise pin",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ApiErrorResponse},
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
        status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse},
    },
)
async def create_promise(
    payload: PromiseCreateRequest,
    service: PromiseServiceDep,
    current_user: CurrentUser,
) -> PromiseResponse:
    """Coordinates are geocoded server-side from `location`."""
    return await service.create_pin(payload, author_id=current_user)


@router.get(
    "/promises/{promise_id}",
    response_model=PromiseResponse,
    summary="Promise by id",
    responses={
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
        status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse},
    },
)
async def get_promise(
    promise_id: UUID,
    service: PromiseServiceDep,
    current_user: CurrentUser,
) -> PromiseResponse:
    return await service.get_pin_by_id(promise_id)


@router.delete(
    "/promises/{promise_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a promise (author only)",
    responses={
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
        status.HTTP_403_FORBIDDEN: {"model": ApiErrorResponse},
        status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse},
    },
)
async def delete_promise(
    promise_id: UUID,
    service: PromiseServiceDep,
    current_user: CurrentUser,
) -> Response:
    await service.delete_pin(promise_id, requester_id=current_user)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
