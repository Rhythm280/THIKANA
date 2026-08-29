from datetime import datetime
from typing import List
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import PaginatedResponse
from app.schemas.traveler import TravelerProfileResponse


class ExperienceResponse(BaseModel):
    id: UUID
    title: str
    location: str
    # Human-readable label, e.g. "26.92°N 75.21°E" (see core.geo.format_coordinates_label).
    coordinates: str
    excerpt: str
    content: List[str] = Field(default_factory=list)
    author: TravelerProfileResponse
    read_time: str
    image_url: str
    tags: List[str] = Field(default_factory=list)
    upvotes: int = 0
    bookmarked: bool = False
    created_at: datetime


PaginatedExperienceResponse = PaginatedResponse[ExperienceResponse]

__all__ = ["ExperienceResponse", "PaginatedExperienceResponse"]
