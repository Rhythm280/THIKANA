"""Experience (chronicle) endpoints. Public reads."""

from typing import Annotated, Optional
from uuid import UUID

from fastapi import APIRouter, Query, status

from app.api.deps import ExperienceServiceDep, OptionalUser, PaginationParams
from app.schemas.common import ApiErrorResponse
from app.schemas.experience import ExperienceResponse, PaginatedExperienceResponse

router = APIRouter(tags=["experiences"])


@router.get(
    "/experiences",
    response_model=PaginatedExperienceResponse,
    summary="List published experiences",
)
async def list_experiences(
    service: ExperienceServiceDep,
    current_user: OptionalUser,
    pagination: PaginationParams,
    tag: Annotated[Optional[str], Query(max_length=100)] = None,
) -> PaginatedExperienceResponse:
    experiences, total = await service.get_all_experiences(
        page=pagination.page, page_size=pagination.page_size, tag=tag
    )
    return PaginatedExperienceResponse.build(
        experiences, total, pagination.page, pagination.page_size
    )


# Declared before "/experiences/{experience_id}" so "featured" is not parsed
# as a UUID path parameter.
@router.get(
    "/experiences/featured",
    response_model=Optional[ExperienceResponse],
    summary="Featured experience, or null when none is published",
)
async def get_featured_experience(
    service: ExperienceServiceDep,
    current_user: OptionalUser,
) -> Optional[ExperienceResponse]:
    return await service.get_featured_experience()


@router.get(
    "/experiences/{experience_id}",
    response_model=ExperienceResponse,
    summary="Experience by id",
    responses={status.HTTP_404_NOT_FOUND: {"model": ApiErrorResponse}},
)
async def get_experience(
    experience_id: UUID,
    service: ExperienceServiceDep,
    current_user: OptionalUser,
) -> ExperienceResponse:
    return await service.get_experience_by_id(experience_id)
