"""Cafe room endpoint (the regional chat room shown in Explore)."""

from typing import Annotated, Optional

from fastapi import APIRouter, Query, status

from app.api.deps import CurrentUser, ExploreServiceDep
from app.schemas.common import ApiErrorResponse
from app.schemas.traveler import CafeRoomResponse

router = APIRouter(tags=["cafe"])


@router.get(
    "/cafe-room",
    response_model=CafeRoomResponse,
    summary="Cafe room for the caller's region",
    responses={
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
        status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse},
    },
)
async def get_cafe_room(
    service: ExploreServiceDep,
    current_user: CurrentUser,
    lat: Annotated[Optional[float], Query(description="Caller latitude")] = None,
    lng: Annotated[Optional[float], Query(description="Caller longitude")] = None,
) -> CafeRoomResponse:
    """`lat`/`lng` are optional: without them the default room is returned."""
    return await service.get_cafe_room(lat, lng)
