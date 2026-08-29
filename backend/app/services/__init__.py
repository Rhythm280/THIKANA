"""Service interfaces (application layer).

These mirror the frontend service boundaries one-for-one (`src/lib/services/*`)
so the contract stays symmetrical across the stack:

    frontend service  ->  repository interface  ->  API repository
                                                        |
                                                        v
    FastAPI router  ->  service (here)  ->  repository  ->  PostgreSQL

Rules encoded in these signatures:

* The caller's identity is always an explicit parameter (`viewer_id`,
  `sender_id`, `user_id`) supplied by the router from the authenticated
  principal — never taken from a request body.
* Reads that can be paginated return `(items, total)`; the router wraps that
  in `PaginatedResponse`.
* Lookups that the contract exposes as a single resource raise
  `NotFoundError`/`ForbiddenError` rather than returning sentinel values, so
  authorization decisions live in one place.
"""

from abc import ABC, abstractmethod
from typing import List, Optional
from uuid import UUID

from app.core.geo import BoundingBox
from app.schemas.experience import ExperienceResponse
from app.schemas.geocode import GeocodeResponse
from app.schemas.guestbook import GuestbookEntryResponse
from app.schemas.memory import MemoryResponse
from app.schemas.message import (
    ChatMessage,
    ConversationSummary,
    MessageCreateRequest,
)
from app.schemas.promise import PromiseCreateRequest, PromiseResponse
from app.schemas.traveler import (
    CafeRoomResponse,
    TravelerProfileResponse,
    TravelerResponse,
    TravelerUpdateRequest,
    UserProfileResponse,
)


class ExploreService(ABC):
    """Nearby travelers, the cafe room, and cafe/direct chat."""

    @abstractmethod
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
        ...

    @abstractmethod
    async def get_cafe_room(
        self,
        latitude: Optional[float] = None,
        longitude: Optional[float] = None,
    ) -> CafeRoomResponse:
        ...

    @abstractmethod
    async def get_traveler_by_id(self, traveler_id: UUID) -> TravelerProfileResponse:
        ...

    @abstractmethod
    async def get_initial_messages(
        self, viewer_id: Optional[UUID] = None
    ) -> dict[str, List[ChatMessage]]:
        ...

    @abstractmethod
    async def get_messages_for_chat(
        self,
        chat_id: str,
        *,
        viewer_id: UUID,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[ChatMessage], int]:
        ...

    @abstractmethod
    async def send_message(
        self, data: MessageCreateRequest, *, sender_id: UUID
    ) -> ChatMessage:
        ...

    @abstractmethod
    async def get_conversations(
        self, *, viewer_id: UUID, page: int = 1, page_size: int = 20
    ) -> tuple[List[ConversationSummary], int]:
        ...


class ProfileService(ABC):
    """The signed-in traveler's own profile page: identity plus memory feeds."""

    @abstractmethod
    async def get_current_user_profile(
        self, user_id: UUID
    ) -> TravelerProfileResponse:
        ...

    @abstractmethod
    async def get_memories(
        self,
        memory_type: str,
        *,
        owner_id: UUID,
        bounds: Optional[BoundingBox] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[MemoryResponse], int]:
        ...

    @abstractmethod
    async def get_memory_by_id(self, memory_id: UUID) -> MemoryResponse:
        ...

    @abstractmethod
    async def get_shared_memories(self, user_id: UUID) -> List[MemoryResponse]:
        ...

    @abstractmethod
    async def get_guestbook_memories(self, user_id: UUID) -> List[MemoryResponse]:
        ...


class PromiseService(ABC):
    """Promise board pins. Deletion is owner-only."""

    @abstractmethod
    async def get_all_pins(
        self,
        *,
        category_filter: str = "all",
        bounds: Optional[BoundingBox] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[PromiseResponse], int]:
        ...

    @abstractmethod
    async def get_pin_by_id(self, pin_id: UUID) -> PromiseResponse:
        ...

    @abstractmethod
    async def create_pin(
        self, pin_data: PromiseCreateRequest, *, author_id: UUID
    ) -> PromiseResponse:
        ...

    @abstractmethod
    async def delete_pin(self, pin_id: UUID, *, requester_id: UUID) -> None:
        ...

    @abstractmethod
    async def get_pins_by_category(
        self, category: str, *, page: int = 1, page_size: int = 20
    ) -> tuple[List[PromiseResponse], int]:
        ...


class ExperienceService(ABC):
    """Published travel chronicles (public reads)."""

    @abstractmethod
    async def get_all_experiences(
        self,
        *,
        page: int = 1,
        page_size: int = 20,
        tag: Optional[str] = None,
    ) -> tuple[List[ExperienceResponse], int]:
        ...

    @abstractmethod
    async def get_experience_by_id(self, experience_id: UUID) -> ExperienceResponse:
        ...

    @abstractmethod
    async def get_featured_experience(self) -> Optional[ExperienceResponse]:
        ...


class UserService(ABC):
    """Account-scoped profile reads/writes."""

    @abstractmethod
    async def get_current_user_profile(
        self, user_id: UUID
    ) -> TravelerProfileResponse:
        ...

    @abstractmethod
    async def get_user_by_id(self, user_id: UUID) -> UserProfileResponse:
        ...

    @abstractmethod
    async def update_profile(
        self, user_id: UUID, data: TravelerUpdateRequest
    ) -> TravelerProfileResponse:
        ...


class GuestbookService(ABC):
    @abstractmethod
    async def get_guestbook_entries(
        self, user_id: UUID, *, page: int = 1, page_size: int = 20
    ) -> tuple[List[GuestbookEntryResponse], int]:
        ...


class GeocodeService(ABC):
    @abstractmethod
    async def geocode_location(self, location: str) -> GeocodeResponse:
        """Resolve a free-text place name. Raises `GeocodeNotFoundError`."""
        ...


__all__ = [
    "ExploreService",
    "ProfileService",
    "PromiseService",
    "ExperienceService",
    "UserService",
    "GuestbookService",
    "GeocodeService",
]
