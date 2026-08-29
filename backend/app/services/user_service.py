"""Account-scoped profile reads and writes."""

from uuid import UUID

from app.core.exceptions import NotFoundError, ValidationError
from app.repositories import UserRepository
from app.schemas.traveler import (
    TravelerProfileResponse,
    TravelerUpdateRequest,
    UserProfileResponse,
)
from app.services import UserService


class UserServiceImpl(UserService):
    def __init__(self, user_repo: UserRepository) -> None:
        self.user_repo = user_repo

    async def get_current_user_profile(
        self, user_id: UUID
    ) -> TravelerProfileResponse:
        profile = await self.user_repo.get_user_profile(user_id)
        if profile is None:
            raise NotFoundError("Profile not found.")
        return profile

    async def get_user_by_id(self, user_id: UUID) -> UserProfileResponse:
        """Public projection: no coordinates, no timestamps, active users only."""
        profile = await self.user_repo.get_public_profile(user_id)
        if profile is None:
            raise NotFoundError("User not found.")
        return profile

    async def update_profile(
        self, user_id: UUID, data: TravelerUpdateRequest
    ) -> TravelerProfileResponse:
        # `user_id` is the authenticated principal; a client cannot patch
        # somebody else's profile because there is no id in the payload.
        if not data.model_dump(exclude_unset=True, exclude_none=True):
            raise ValidationError("No profile fields were provided.")

        profile = await self.user_repo.update_profile(user_id, data)
        if profile is None:
            raise NotFoundError("Profile not found.")
        return profile
