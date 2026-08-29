from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import PaginatedResponse


class GuestbookEntryResponse(BaseModel):
    id: UUID
    name: str
    # Single character initial or an image URL, as rendered by the frontend.
    avatar: str
    location: str
    # Free text so the frontend can show a relative label ("3 days ago").
    date: str
    message: str


PaginatedGuestbookEntryResponse = PaginatedResponse[GuestbookEntryResponse]

__all__ = ["GuestbookEntryResponse", "PaginatedGuestbookEntryResponse"]
