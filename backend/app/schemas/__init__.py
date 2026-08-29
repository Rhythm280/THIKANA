"""Pydantic request/response schemas.

The API contract lives in `docs/api-contract.md`; these models are its
executable form. Field names are snake_case on the wire; the frontend's
`src/lib/api/mappers.ts` translates to its camelCase domain types.
"""

from app.schemas.auth import (
    Token,
    TokenData,
    UserLogin,
    UserRegister,
    UserResponse,
)
from app.schemas.common import (
    ApiError,
    ApiErrorResponse,
    Coordinates,
    ErrorCodes,
    PaginatedResponse,
    compute_has_more,
)
from app.schemas.experience import ExperienceResponse, PaginatedExperienceResponse
from app.schemas.geocode import GeocodeRequest, GeocodeResponse
from app.schemas.guestbook import (
    GuestbookEntryResponse,
    PaginatedGuestbookEntryResponse,
)
from app.schemas.memory import MemoryResponse, PaginatedMemoryResponse
from app.schemas.message import (
    ChatMessage,
    ChatType,
    ConversationSummary,
    MessageCreateRequest,
    MessageResponse,
    PaginatedConversationResponse,
    PaginatedMessageResponse,
)
from app.schemas.promise import (
    PaginatedPromiseResponse,
    PinCategory,
    PromiseCreateRequest,
    PromiseFilter,
    PromiseResponse,
)
from app.schemas.traveler import (
    CafeRoomResponse,
    PaginatedTravelerResponse,
    TravelerBase,
    TravelerProfileResponse,
    TravelerResponse,
    TravelerStatus,
    TravelerUpdateRequest,
    UserProfileResponse,
)
from app.schemas.upload import UploadResponse

__all__ = [
    # auth
    "Token",
    "TokenData",
    "UserRegister",
    "UserLogin",
    "UserResponse",
    # common
    "ApiError",
    "ApiErrorResponse",
    "Coordinates",
    "ErrorCodes",
    "PaginatedResponse",
    "compute_has_more",
    # traveler / user
    "TravelerBase",
    "TravelerResponse",
    "TravelerProfileResponse",
    "TravelerUpdateRequest",
    "TravelerStatus",
    "UserProfileResponse",
    "CafeRoomResponse",
    "PaginatedTravelerResponse",
    # memory
    "MemoryResponse",
    "PaginatedMemoryResponse",
    # promise
    "PinCategory",
    "PromiseFilter",
    "PromiseResponse",
    "PromiseCreateRequest",
    "PaginatedPromiseResponse",
    # experience
    "ExperienceResponse",
    "PaginatedExperienceResponse",
    # message
    "ChatType",
    "ChatMessage",
    "MessageResponse",
    "MessageCreateRequest",
    "ConversationSummary",
    "PaginatedMessageResponse",
    "PaginatedConversationResponse",
    # guestbook
    "GuestbookEntryResponse",
    "PaginatedGuestbookEntryResponse",
    # geocode
    "GeocodeRequest",
    "GeocodeResponse",
    # upload
    "UploadResponse",
]
