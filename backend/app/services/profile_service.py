"""Profile feature: the signed-in traveler's identity and memory feeds."""

from typing import List, Optional
from uuid import UUID

from app.core.exceptions import NotFoundError, ValidationError
from app.core.geo import BoundingBox
from app.repositories import MemoryRepository, UserRepository
from app.schemas.memory import MEMORY_TYPES, MemoryResponse
from app.schemas.traveler import TravelerProfileResponse
from app.services import ProfileService


class ProfileServiceImpl(ProfileService):
    def __init__(
        self,
        user_repo: UserRepository,
        memory_repo: MemoryRepository,
    ) -> None:
        self.user_repo = user_repo
        self.memory_repo = memory_repo

    async def get_current_user_profile(
        self, user_id: UUID
    ) -> TravelerProfileResponse:
        profile = await self.user_repo.get_user_profile(user_id)
        if profile is None:
            raise NotFoundError("Profile not found.")
        return profile

    async def get_memories(
        self,
        memory_type: str,
        *,
        owner_id: UUID,
        bounds: Optional[BoundingBox] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[MemoryResponse], int]:
        if memory_type not in MEMORY_TYPES:
            raise ValidationError(
                "Unsupported memory type.",
                details={"allowed": list(MEMORY_TYPES)},
            )
        return await self.memory_repo.get_memories(
            memory_type,
            owner_id,
            bounds=bounds,
            page=page,
            page_size=page_size,
        )

    async def get_memory_by_id(self, memory_id: UUID) -> MemoryResponse:
        memory = await self.memory_repo.get_memory_by_id(memory_id)
        if memory is None:
            raise NotFoundError("Memory not found.")
        return memory

    async def get_shared_memories(self, user_id: UUID) -> List[MemoryResponse]:
        return await self.memory_repo.get_profile_feed_memories(user_id)

    async def get_guestbook_memories(self, user_id: UUID) -> List[MemoryResponse]:
        return await self.memory_repo.get_guestbook_memories(user_id)
