"""Explore feature: nearby travelers, the cafe room, and chat."""

from typing import List, Optional
from uuid import UUID

from app.core.config import settings
from app.core.exceptions import ForbiddenError, NotFoundError
from app.core.geo import validate_latitude, validate_longitude, validate_radius_km
from app.repositories import MessageRepository, TravelerRepository
from app.schemas.message import (
    ChatMessage,
    ConversationSummary,
    MessageCreateRequest,
)
from app.schemas.traveler import (
    CafeRoomResponse,
    TravelerProfileResponse,
    TravelerResponse,
)
from app.services import ExploreService


class ExploreServiceImpl(ExploreService):
    def __init__(
        self,
        traveler_repo: TravelerRepository,
        message_repo: MessageRepository,
    ) -> None:
        self.traveler_repo = traveler_repo
        self.message_repo = message_repo

    async def get_nearby_travelers(
        self,
        latitude: float,
        longitude: float,
        radius_km: Optional[float] = None,
        *,
        viewer_id: Optional[UUID] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[TravelerResponse], int]:
        latitude = validate_latitude(latitude)
        longitude = validate_longitude(longitude)
        radius_km = validate_radius_km(
            settings.DEFAULT_NEARBY_RADIUS_KM if radius_km is None else radius_km,
            max_radius_km=settings.MAX_NEARBY_RADIUS_KM,
        )
        # "Nearby travelers" means other people — never the caller.
        return await self.traveler_repo.get_nearby_travelers(
            latitude,
            longitude,
            radius_km,
            exclude_user_id=viewer_id,
            page=page,
            page_size=page_size,
        )

    async def get_cafe_room(
        self,
        latitude: Optional[float] = None,
        longitude: Optional[float] = None,
    ) -> CafeRoomResponse:
        if latitude is not None:
            latitude = validate_latitude(latitude)
        if longitude is not None:
            longitude = validate_longitude(longitude)

        room = await self.traveler_repo.get_cafe_room(latitude, longitude)
        if room is None:
            raise NotFoundError("No cafe room is available for this location.")
        return room

    async def get_traveler_by_id(self, traveler_id: UUID) -> TravelerProfileResponse:
        traveler = await self.traveler_repo.get_traveler_by_id(traveler_id)
        if traveler is None:
            raise NotFoundError("Traveler not found.")
        return traveler

    async def get_initial_messages(
        self, viewer_id: Optional[UUID] = None
    ) -> dict[str, List[ChatMessage]]:
        return await self.message_repo.get_initial_messages(viewer_id)

    async def get_messages_for_chat(
        self,
        chat_id: str,
        *,
        viewer_id: UUID,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[ChatMessage], int]:
        await self._require_chat_access(chat_id, viewer_id)
        return await self.message_repo.get_messages_for_chat(
            chat_id, viewer_id, page=page, page_size=page_size
        )

    async def send_message(
        self, data: MessageCreateRequest, *, sender_id: UUID
    ) -> ChatMessage:
        await self._require_chat_access(data.chat_id, sender_id)
        # The sender is the authenticated principal; the request body cannot
        # nominate an author.
        return await self.message_repo.send_message(
            data.chat_id, sender_id, data.text.strip()
        )

    async def get_conversations(
        self, *, viewer_id: UUID, page: int = 1, page_size: int = 20
    ) -> tuple[List[ConversationSummary], int]:
        return await self.message_repo.get_conversations(
            viewer_id, page=page, page_size=page_size
        )

    async def _require_chat_access(self, chat_id: str, user_id: UUID) -> None:
        if not await self.message_repo.is_chat_participant(chat_id, user_id):
            # Deliberately indistinguishable from "chat does not exist" so the
            # endpoint cannot be used to enumerate private conversations.
            raise ForbiddenError("You are not a participant in this conversation.")
