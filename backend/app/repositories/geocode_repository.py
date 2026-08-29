"""PostgreSQL implementation of GeocodeRepository.

Place names are matched case-insensitively against rows that already carry a
PostGIS point (promises, memories, experiences, travelers, cafe rooms). Matching
is done with bound parameters via SQLAlchemy — no string-built SQL.
"""

from typing import Optional

from sqlalchemy import Integer, Select, cast, func, literal, select, union_all
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.cafe import CafeRoom
from app.models.experience import Experience
from app.models.memory import Memory
from app.models.promise import Promise
from app.models.traveler import Traveler
from app.repositories import GeocodeRepository
from app.repositories.geo_sql import latitude_of, longitude_of


def _source(location_column, geography_column, rank: int) -> Select:
    return select(
        func.lower(location_column).label("location"),
        latitude_of(geography_column).label("latitude"),
        longitude_of(geography_column).label("longitude"),
        # Lower rank wins: pins and memories are the most specific places,
        # a traveler's current city the least.
        cast(literal(rank), Integer).label("rank"),
    ).where(location_column.isnot(None), geography_column.isnot(None))


class PostgresGeocodeRepository(GeocodeRepository):
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def find_coordinates_for_location(
        self, location: str
    ) -> Optional[tuple[float, float]]:
        needle = location.strip().lower()
        if not needle:
            return None

        candidates = union_all(
            _source(Promise.location, Promise.coordinates, 1),
            _source(Memory.location, Memory.coordinates, 2),
            _source(Experience.location, Experience.coordinates, 3),
            _source(CafeRoom.location, CafeRoom.center_coordinates, 4),
            _source(Traveler.location, Traveler.coordinates, 5),
        ).subquery()

        row = (
            await self._session.execute(
                select(candidates.c.latitude, candidates.c.longitude)
                .where(candidates.c.location == needle)
                .order_by(candidates.c.rank)
                .limit(1)
            )
        ).first()
        if row is None or row.latitude is None or row.longitude is None:
            return None
        return float(row.latitude), float(row.longitude)
