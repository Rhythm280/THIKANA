"""Repository interfaces (ports).

Services depend only on these abstractions, never on SQLAlchemy. That keeps the
service layer unit-testable without database drivers, and lets the persistence
implementation change without touching business logic.

Implementations live in sibling modules (`traveler_repository.py`, …) and are
imported by name from `app.api.deps` — this package's `__init__` intentionally
imports no SQLAlchemy so `from app.repositories import X` stays driver-free.

List queries return `(items, total)` so routers can build the contract's
paginated envelope without a second count round-trip in the service layer.
"""

from abc import ABC, abstractmethod
from typing import Optional
from uuid import UUID

from app.core.geo import BoundingBox
from app.schemas.experience import ExperienceResponse
from app.schemas.guestbook import GuestbookEntryResponse
from app.schemas.memory import MemoryResponse
from app.schemas.message import ConversationSummary, MessageResponse
from app.schemas.promise import PromiseCreateRequest, PromiseResponse
from app.schemas.traveler import (
    CafeRoomResponse,
    TravelerProfileResponse,
    TravelerResponse,
    TravelerUpdateRequest,
    UserProfileResponse,
)

class TravelerRepository(ABC):
    @abstractmethod
    async def get_nearby_travelers(
        self,
        latitude: float,
        longitude: float,
        radius_km: float,
        *,
        exclude_user_id: Optional[UUID] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[TravelerResponse], int]:
        """Travelers within `radius_km`, nearest first, with total match count."""

    @abstractmethod
    async def get_traveler_by_id(
        self, traveler_id: UUID
    ) -> Optional[TravelerProfileResponse]:
        ...

    @abstractmethod
    async def get_cafe_room(
        self, latitude: Optional[float] = None, longitude: Optional[float] = None
    ) -> Optional[CafeRoomResponse]:
        """The cafe room covering the given point, or the default room."""


class MessageRepository(ABC):
    @abstractmethod
    async def get_initial_messages(
        self, viewer_id: Optional[UUID] = None
    ) -> dict[str, list[MessageResponse]]:
        """Messages for every chat the viewer participates in, keyed by chat_id."""

    @abstractmethod
    async def get_messages_for_chat(
        self,
        chat_id: str,
        viewer_id: Optional[UUID] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[MessageResponse], int]:
        ...

    @abstractmethod
    async def send_message(
        self, chat_id: str, sender_id: UUID, text: str
    ) -> MessageResponse:
        """Persist a message. `sender_id` comes from the authenticated principal."""

    @abstractmethod
    async def get_conversations(
        self, user_id: UUID, page: int = 1, page_size: int = 20
    ) -> tuple[list[ConversationSummary], int]:
        ...

    @abstractmethod
    async def is_chat_participant(self, chat_id: str, user_id: UUID) -> bool:
        """Authorization support: may this user read/write this chat?"""


class MemoryRepository(ABC):
    @abstractmethod
    async def get_memories(
        self,
        memory_type: str,
        profile_owner_id: UUID,
        *,
        bounds: Optional[BoundingBox] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[MemoryResponse], int]:
        ...

    @abstractmethod
    async def get_memory_by_id(self, memory_id: UUID) -> Optional[MemoryResponse]:
        ...

    @abstractmethod
    async def get_guestbook_memories(
        self, profile_owner_id: UUID
    ) -> list[MemoryResponse]:
        ...

    @abstractmethod
    async def get_profile_feed_memories(
        self, profile_owner_id: UUID
    ) -> list[MemoryResponse]:
        ...


class PromiseRepository(ABC):
    @abstractmethod
    async def get_promises(
        self,
        *,
        category_filter: str = "all",
        bounds: Optional[BoundingBox] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[PromiseResponse], int]:
        ...

    @abstractmethod
    async def get_promise_by_id(self, promise_id: UUID) -> Optional[PromiseResponse]:
        ...

    @abstractmethod
    async def create_promise(
        self,
        data: PromiseCreateRequest,
        *,
        author_id: UUID,
        author_name: str,
        latitude: float,
        longitude: float,
    ) -> PromiseResponse:
        """Create a pin owned by `author_id` (never taken from the request body)."""

    @abstractmethod
    async def delete_promise(self, promise_id: UUID) -> None:
        ...

    @abstractmethod
    async def get_promises_by_category(
        self, category: str, *, page: int = 1, page_size: int = 20
    ) -> tuple[list[PromiseResponse], int]:
        ...


class ExperienceRepository(ABC):
    @abstractmethod
    async def get_experiences(
        self,
        *,
        page: int = 1,
        page_size: int = 20,
        tag: Optional[str] = None,
        author_id: Optional[UUID] = None,
    ) -> tuple[list[ExperienceResponse], int]:
        ...

    @abstractmethod
    async def get_experience_by_id(
        self, experience_id: UUID
    ) -> Optional[ExperienceResponse]:
        ...

    @abstractmethod
    async def get_featured_experience(self) -> Optional[ExperienceResponse]:
        ...


class UserRepository(ABC):
    @abstractmethod
    async def get_user_profile(self, user_id: UUID) -> Optional[TravelerProfileResponse]:
        """Full profile for the authenticated owner."""

    @abstractmethod
    async def get_public_profile(self, user_id: UUID) -> Optional[UserProfileResponse]:
        """Reduced projection safe for unauthenticated callers."""

    @abstractmethod
    async def update_profile(
        self, user_id: UUID, data: TravelerUpdateRequest
    ) -> Optional[TravelerProfileResponse]:
        ...

    @abstractmethod
    async def get_display_name(self, user_id: UUID) -> Optional[str]:
        """Author name used when denormalising onto created records."""


class GuestbookRepository(ABC):
    @abstractmethod
    async def get_guestbook_entries(
        self, user_id: UUID, *, page: int = 1, page_size: int = 20
    ) -> tuple[list[GuestbookEntryResponse], int]:
        ...


class GeocodeRepository(ABC):
    """Resolves free-text place names against already-geocoded rows.

    Every location the app has ever pinned carries a PostGIS point, so the
    database itself is a gazetteer for the places this product cares about.
    """

    @abstractmethod
    async def find_coordinates_for_location(
        self, location: str
    ) -> Optional[tuple[float, float]]:
        """`(latitude, longitude)` for a known place name, else None."""


__all__ = [
    "TravelerRepository",
    "MessageRepository",
    "MemoryRepository",
    "PromiseRepository",
    "ExperienceRepository",
    "UserRepository",
    "GuestbookRepository",
    "GeocodeRepository",
]
