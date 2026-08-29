from datetime import datetime
from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import PaginatedResponse

PinCategory = Literal["tip", "warning", "note"]
PromiseFilter = Literal["all", "tip", "warning", "note"]


class PromiseResponse(BaseModel):
    id: UUID
    title: str
    category: PinCategory
    latitude: float
    longitude: float
    description: str
    location: str
    # Author display name, denormalised for the map popups.
    author: str
    author_id: Optional[UUID] = None
    created_at: datetime


class PromiseCreateRequest(BaseModel):
    """Client payload for a new pin.

    Deliberately carries no author field — ownership is taken from the
    authenticated principal, never from the request body.
    """

    title: str = Field(..., min_length=1, max_length=255)
    location: str = Field(..., min_length=1, max_length=255)
    category: PinCategory
    description: str = Field(..., min_length=1, max_length=4000)


PaginatedPromiseResponse = PaginatedResponse[PromiseResponse]

__all__ = [
    "PinCategory",
    "PromiseFilter",
    "PromiseResponse",
    "PromiseCreateRequest",
    "PaginatedPromiseResponse",
]
