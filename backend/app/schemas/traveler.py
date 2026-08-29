from datetime import datetime
from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import Coordinates, PaginatedResponse

TravelerStatus = Literal["online", "away"]


class TravelerBase(BaseModel):
    id: UUID
    name: str
    role: str
    location: Optional[str] = None
    avatar_url: Optional[str] = None
    coordinates: Optional[Coordinates] = None
    distance: Optional[str] = None
    status: Optional[TravelerStatus] = None


class TravelerResponse(TravelerBase):
    """Nearby traveler as consumed by the Explore view."""


class TravelerProfileResponse(TravelerBase):
    """Full profile including stats."""

    journeys: int = 0
    places: int = 0
    paths: int = 0
    created_at: datetime
    updated_at: datetime


class TravelerUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    role: Optional[str] = Field(default=None, min_length=1, max_length=100)
    location: Optional[str] = Field(default=None, max_length=255)
    avatar_url: Optional[str] = Field(default=None, max_length=500)


class UserProfileResponse(BaseModel):
    """Public profile projection (no coordinates, no timestamps)."""

    id: UUID
    name: str
    role: str
    location: Optional[str] = None
    avatar_url: Optional[str] = None
    journeys: int = 0
    places: int = 0
    paths: int = 0


class CafeRoomResponse(BaseModel):
    id: UUID
    name: str
    location: str
    travelers_nearby: int
    center: Coordinates
    radius_km: float


PaginatedTravelerResponse = PaginatedResponse[TravelerResponse]

__all__ = [
    "TravelerStatus",
    "TravelerBase",
    "TravelerResponse",
    "TravelerProfileResponse",
    "TravelerUpdateRequest",
    "UserProfileResponse",
    "CafeRoomResponse",
    "PaginatedTravelerResponse",
]
