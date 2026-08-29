"""Experiences (chronicles): public, read-only in Phase 4."""

from typing import List, Optional
from uuid import UUID

from app.core.exceptions import NotFoundError
from app.repositories import ExperienceRepository
from app.schemas.experience import ExperienceResponse
from app.services import ExperienceService


class ExperienceServiceImpl(ExperienceService):
    def __init__(self, experience_repo: ExperienceRepository) -> None:
        self.experience_repo = experience_repo

    async def get_all_experiences(
        self,
        *,
        page: int = 1,
        page_size: int = 20,
        tag: Optional[str] = None,
    ) -> tuple[List[ExperienceResponse], int]:
        return await self.experience_repo.get_experiences(
            page=page, page_size=page_size, tag=tag
        )

    async def get_experience_by_id(self, experience_id: UUID) -> ExperienceResponse:
        experience = await self.experience_repo.get_experience_by_id(experience_id)
        if experience is None:
            raise NotFoundError("Experience not found.")
        return experience

    async def get_featured_experience(self) -> Optional[ExperienceResponse]:
        # No content yet is a valid state for a fresh database, so this returns
        # None rather than raising — the contract allows a null body here.
        return await self.experience_repo.get_featured_experience()
