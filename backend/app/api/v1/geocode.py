"""Server-side geocoding endpoint.

A 404 means "no match" — callers may treat the response as `null`.
"""

from fastapi import APIRouter, status

from app.api.deps import GeocodeServiceDep, OptionalUser
from app.schemas.common import ApiErrorResponse
from app.schemas.geocode import GeocodeRequest, GeocodeResponse

router = APIRouter(tags=["geocode"])


@router.post(
    "/geocode",
    response_model=GeocodeResponse,
    summary="Resolve a location string to coordinates",
    responses={
        status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse},
        status.HTTP_504_GATEWAY_TIMEOUT: {"model": ApiErrorResponse},
    },
)
async def geocode(
    payload: GeocodeRequest,
    service: GeocodeServiceDep,
    current_user: OptionalUser,
) -> GeocodeResponse:
    return await service.geocode_location(payload.location)
