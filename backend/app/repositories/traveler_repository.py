"""PostgreSQL/PostGIS implementation of TravelerRepository."""

from typing import Optional
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.geo import format_distance
from app.models.cafe import CafeRoom
from app.models.traveler import Traveler
from app.repositories import TravelerRepository
from app.repositories.geo_sql import (
    distance_meters,
    latitude_of,
    longitude_of,
    within_radius,
)
from app.schemas.common import Coordinates
from app.schemas.traveler import (
    CafeRoomResponse,
    TravelerProfileResponse,
    TravelerResponse,
)


class PostgresTravelerRepository(TravelerRepository):
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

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
        distance = distance_meters(Traveler.coordinates, latitude, longitude)
        predicate = Traveler.coordinates.isnot(None) & within_radius(
            Traveler.coordinates, latitude, longitude, radius_km
        )
        if exclude_user_id is not None:
            predicate = predicate & (Traveler.user_id != exclude_user_id)

        total = await self._session.scalar(
            select(func.count()).select_from(Traveler).where(predicate)
        )

        rows = (
            await self._session.execute(
                select(
                    Traveler.id,
                    Traveler.name,
                    Traveler.role,
                    Traveler.location,
                    Traveler.avatar_url,
                    Traveler.status,
                    latitude_of(Traveler.coordinates).label("latitude"),
                    longitude_of(Traveler.coordinates).label("longitude"),
                    distance.label("distance_meters"),
                )
                .where(predicate)
                .order_by(distance.asc())
                .offset(max(page - 1, 0) * page_size)
                .limit(page_size)
            )
        ).all()

        travelers = [
            TravelerResponse(
                id=row.id,
                name=row.name,
                role=row.role,
                location=row.location,
                avatar_url=row.avatar_url,
                coordinates=Coordinates(latitude=row.latitude, longitude=row.longitude),
                distance=format_distance(row.distance_meters),
                status=row.status if row.status in ("online", "away") else None,
            )
            for row in rows
        ]
        return travelers, int(total or 0)

    async def get_traveler_by_id(
        self, traveler_id: UUID
    ) -> Optional[TravelerProfileResponse]:
        row = (
            await self._session.execute(
                select(
                    Traveler.id,
                    Traveler.name,
                    Traveler.role,
                    Traveler.location,
                    Traveler.avatar_url,
                    Traveler.journeys,
                    Traveler.places,
                    Traveler.paths_crossed,
                    Traveler.status,
                    Traveler.created_at,
                    Traveler.updated_at,
                    latitude_of(Traveler.coordinates).label("latitude"),
                    longitude_of(Traveler.coordinates).label("longitude"),
                ).where(Traveler.id == traveler_id)
            )
        ).first()
        if row is None:
            return None

        coordinates = (
            Coordinates(latitude=row.latitude, longitude=row.longitude)
            if row.latitude is not None and row.longitude is not None
            else None
        )
        return TravelerProfileResponse(
            id=row.id,
            name=row.name,
            role=row.role,
            location=row.location,
            avatar_url=row.avatar_url,
            coordinates=coordinates,
            status=row.status if row.status in ("online", "away") else None,
            journeys=row.journeys,
            places=row.places,
            paths=row.paths_crossed,
            created_at=row.created_at,
            updated_at=row.updated_at,
        )

    async def get_cafe_room(
        self, latitude: Optional[float] = None, longitude: Optional[float] = None
    ) -> Optional[CafeRoomResponse]:
        query = select(
            CafeRoom.id,
            CafeRoom.name,
            CafeRoom.location,
            CafeRoom.travelers_nearby,
            CafeRoom.radius_km,
            latitude_of(CafeRoom.center_coordinates).label("latitude"),
            longitude_of(CafeRoom.center_coordinates).label("longitude"),
        )
        if latitude is not None and longitude is not None:
            # Nearest room to the caller.
            query = query.order_by(
                distance_meters(CafeRoom.center_coordinates, latitude, longitude).asc()
            )
        else:
            query = query.order_by(CafeRoom.created_at.asc())

        row = (await self._session.execute(query.limit(1))).first()
        if row is None:
            return None

        return CafeRoomResponse(
            id=row.id,
            name=row.name,
            location=row.location,
            travelers_nearby=row.travelers_nearby,
            center=Coordinates(latitude=row.latitude, longitude=row.longitude),
            radius_km=row.radius_km,
        )
