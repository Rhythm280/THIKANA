"""Server-side geocoding endpoint.

A 404 means "no match" — which is exactly how the existing frontend client
(`src/lib/api/promises.ts`) turns the response into `null`.
"""

from fastapi import APIRouter, status

from app.api.deps import CurrentUser, GeocodeServiceDep
from app.schemas.common import ApiErrorResponse
from app.schemas.geocode import GeocodeRequest, GeocodeResponse

router = APIRouter(tags=["geocode"])


@router.post(
    "/geocode",
    response_model=GeocodeResponse,
    summary="Resolve a location string to coordinates",
    responses={
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
        status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse},
        status.HTTP_504_GATEWAY_TIMEOUT: {"model": ApiErrorResponse},
    },
)
async def geocode(
    payload: GeocodeRequest,
    service: GeocodeServiceDep,
    current_user: CurrentUser,
) -> GeocodeResponse:
    return await service.geocode_location(payload.location)
