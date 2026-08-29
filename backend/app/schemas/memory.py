from typing import Literal, Optional, get_args
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import Coordinates, PaginatedResponse

# The two memory feeds a profile exposes:
#   "shared"    — memories the profile owner posted themselves
#   "guestbook" — memories other travelers left on that profile
MemoryType = Literal["guestbook", "shared"]
MEMORY_TYPES: tuple[str, ...] = get_args(MemoryType)


class MemoryResponse(BaseModel):
    id: UUID
    image_url: str
    image_alt: str
    location: str
    traveler_name: str
    traveler_role: str
    story: str
    # Stored as free text so the frontend can render either a relative label
    # ("2 days ago") or an ISO timestamp, matching the existing mock data.
    timestamp: str
    paths_crossed: int = 0
    coordinates: Optional[Coordinates] = None
    is_active_proximity: Optional[bool] = None


PaginatedMemoryResponse = PaginatedResponse[MemoryResponse]

__all__ = [
    "MemoryType",
    "MEMORY_TYPES",
    "MemoryResponse",
    "PaginatedMemoryResponse",
]
