"""PostgreSQL/PostGIS implementation of MemoryRepository."""

from typing import Optional
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.geo import BoundingBox
from app.models.memory import Memory
from app.repositories import MemoryRepository
from app.repositories.geo_sql import latitude_of, longitude_of, within_bounds
from app.schemas.common import Coordinates
from app.schemas.memory import MemoryResponse

# Feed semantics (types themselves are declared in app.schemas.memory):
#   "shared"    — memories the profile owner posted themselves
#   "guestbook" — memories other travelers left on that profile
MEMORY_TYPE_SHARED = "shared"
MEMORY_TYPE_GUESTBOOK = "guestbook"

_COLUMNS = (
    Memory.id,
    Memory.image_url,
    Memory.image_alt,
    Memory.location,
    Memory.traveler_name,
    Memory.traveler_role,
    Memory.story,
    Memory.timestamp,
    Memory.paths_crossed,
    Memory.is_active_proximity,
)


def _to_response(row) -> MemoryResponse:
    coordinates = (
        Coordinates(latitude=row.latitude, longitude=row.longitude)
        if row.latitude is not None and row.longitude is not None
        else None
    )
    return MemoryResponse(
        id=row.id,
        image_url=row.image_url,
        image_alt=row.image_alt,
        location=row.location,
        traveler_name=row.traveler_name,
        traveler_role=row.traveler_role,
        story=row.story,
        timestamp=row.timestamp,
        paths_crossed=row.paths_crossed,
        coordinates=coordinates,
        is_active_proximity=row.is_active_proximity,
    )


def _select_memories():
    return select(
        *_COLUMNS,
        latitude_of(Memory.coordinates).label("latitude"),
        longitude_of(Memory.coordinates).label("longitude"),
    )


class PostgresMemoryRepository(MemoryRepository):
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    def _type_predicate(self, memory_type: str, profile_owner_id: UUID):
        owned = Memory.profile_owner_id == profile_owner_id
        if memory_type == MEMORY_TYPE_GUESTBOOK:
            return owned & (Memory.author_id != profile_owner_id)
        if memory_type == MEMORY_TYPE_SHARED:
            return owned & (Memory.author_id == profile_owner_id)
        return owned

    async def get_memories(
        self,
        memory_type: str,
        profile_owner_id: UUID,
        *,
        bounds: Optional[BoundingBox] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[MemoryResponse], int]:
        predicate = self._type_predicate(memory_type, profile_owner_id)
        if bounds is not None:
            predicate = predicate & within_bounds(Memory.coordinates, bounds)

        total = await self._session.scalar(
            select(func.count()).select_from(Memory).where(predicate)
        )
        rows = (
            await self._session.execute(
                _select_memories()
                .where(predicate)
                .order_by(Memory.created_at.desc())
                .offset(max(page - 1, 0) * page_size)
                .limit(page_size)
            )
        ).all()
        return [_to_response(row) for row in rows], int(total or 0)

    async def get_memory_by_id(self, memory_id: UUID) -> Optional[MemoryResponse]:
        row = (
            await self._session.execute(
                _select_memories().where(Memory.id == memory_id)
            )
        ).first()
        return _to_response(row) if row is not None else None

    async def get_guestbook_memories(
        self, profile_owner_id: UUID
    ) -> list[MemoryResponse]:
        memories, _ = await self.get_memories(
            MEMORY_TYPE_GUESTBOOK, profile_owner_id, page=1, page_size=100
        )
        return memories

    async def get_profile_feed_memories(
        self, profile_owner_id: UUID
    ) -> list[MemoryResponse]:
        memories, _ = await self.get_memories(
            MEMORY_TYPE_SHARED, profile_owner_id, page=1, page_size=100
        )
        return memories
