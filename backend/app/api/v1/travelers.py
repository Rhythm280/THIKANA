"""Traveler endpoints: proximity search and traveler profiles."""

from typing import Annotated, Optional
from uuid import UUID

from fastapi import APIRouter, Query, status

from app.api.deps import CurrentUser, ExploreServiceDep, PaginationParams
from app.schemas.common import ApiErrorResponse
from app.schemas.traveler import PaginatedTravelerResponse, TravelerProfileResponse

router = APIRouter(tags=["travelers"])


@router.get(
    "/travelers/nearby",
    response_model=PaginatedTravelerResponse,
    summary="Travelers within a radius, nearest first",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ApiErrorResponse},
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
    },
)
async def get_nearby_travelers(
    service: ExploreServiceDep,
    current_user: CurrentUser,
    pagination: PaginationParams,
    lat: Annotated[float, Query(description="Latitude of the search centre")],
    lng: Annotated[float, Query(description="Longitude of the search centre")],
    radius_km: Annotated[
        Optional[float], Query(gt=0, description="Search radius in kilometres")
    ] = None,
) -> PaginatedTravelerResponse:
    travelers, total = await service.get_nearby_travelers(
        lat,
        lng,
        radius_km,
        viewer_id=current_user,
        page=pagination.page,
        page_size=pagination.page_size,
    )
    return PaginatedTravelerResponse.build(
        travelers, total, pagination.page, pagination.page_size
    )


@router.get(
    "/travelers/{traveler_id}",
    response_model=TravelerProfileResponse,
    summary="Traveler profile by id",
    responses={
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
        status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse},
    },
)
async def get_traveler(
    traveler_id: UUID,
    service: ExploreServiceDep,
    current_user: CurrentUser,
) -> TravelerProfileResponse:
    return await service.get_traveler_by_id(traveler_id)
