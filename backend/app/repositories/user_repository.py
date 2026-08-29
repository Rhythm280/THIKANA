"""PostgreSQL implementation of UserRepository."""

from typing import Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.traveler import Traveler
from app.models.user import User
from app.repositories import UserRepository
from app.repositories.geo_sql import latitude_of, longitude_of
from app.schemas.common import Coordinates
from app.schemas.traveler import (
    TravelerProfileResponse,
    TravelerUpdateRequest,
    UserProfileResponse,
)


class PostgresUserRepository(UserRepository):
    """Profile reads/writes.

    A user's public-facing identity lives on the linked `Traveler` row; the
    `users` row holds credentials and counters. Profile responses prefer the
    traveler row and fall back to the user row when no traveler exists yet.
    """

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_user_profile(
        self, user_id: UUID
    ) -> Optional[TravelerProfileResponse]:
        row = (
            await self._session.execute(
                select(
                    User.id,
                    User.full_name,
                    User.role,
                    User.location,
                    User.avatar_url,
                    User.journeys_count,
                    User.places_count,
                    User.paths_crossed_count,
                    User.created_at,
                    User.updated_at,
                    Traveler.name.label("traveler_name"),
                    Traveler.role.label("traveler_role"),
                    Traveler.location.label("traveler_location"),
                    Traveler.avatar_url.label("traveler_avatar_url"),
                    Traveler.status.label("traveler_status"),
                    latitude_of(Traveler.coordinates).label("latitude"),
                    longitude_of(Traveler.coordinates).label("longitude"),
                )
                .outerjoin(Traveler, Traveler.user_id == User.id)
                .where(User.id == user_id)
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
            name=row.traveler_name or row.full_name,
            role=row.traveler_role or row.role,
            location=row.traveler_location or row.location,
            avatar_url=row.traveler_avatar_url or row.avatar_url,
            coordinates=coordinates,
            status=row.traveler_status
            if row.traveler_status in ("online", "away")
            else None,
            journeys=row.journeys_count,
            places=row.places_count,
            paths=row.paths_crossed_count,
            created_at=row.created_at,
            updated_at=row.updated_at,
        )

    async def get_public_profile(self, user_id: UUID) -> Optional[UserProfileResponse]:
        row = (
            await self._session.execute(
                select(
                    User.id,
                    User.full_name,
                    User.role,
                    User.location,
                    User.avatar_url,
                    User.journeys_count,
                    User.places_count,
                    User.paths_crossed_count,
                    Traveler.name.label("traveler_name"),
                    Traveler.role.label("traveler_role"),
                    Traveler.location.label("traveler_location"),
                    Traveler.avatar_url.label("traveler_avatar_url"),
                )
                .outerjoin(Traveler, Traveler.user_id == User.id)
                .where(User.id == user_id, User.is_active.is_(True))
            )
        ).first()
        if row is None:
            return None

        return UserProfileResponse(
            id=row.id,
            name=row.traveler_name or row.full_name,
            role=row.traveler_role or row.role,
            location=row.traveler_location or row.location,
            avatar_url=row.traveler_avatar_url or row.avatar_url,
            journeys=row.journeys_count,
            places=row.places_count,
            paths=row.paths_crossed_count,
        )

    async def update_profile(
        self, user_id: UUID, data: TravelerUpdateRequest
    ) -> Optional[TravelerProfileResponse]:
        user = await self._session.get(User, user_id)
        if user is None:
            return None

        changes = data.model_dump(exclude_unset=True, exclude_none=True)
        field_map = {
            "name": "full_name",
            "role": "role",
            "location": "location",
            "avatar_url": "avatar_url",
        }
        for field, value in changes.items():
            attribute = field_map.get(field)
            if attribute is not None:
                setattr(user, attribute, value)

        traveler = await self._session.scalar(
            select(Traveler).where(Traveler.user_id == user_id)
        )
        if traveler is not None:
            for field, value in changes.items():
                if field in {"name", "role", "location", "avatar_url"}:
                    setattr(traveler, field, value)

        await self._session.commit()
        return await self.get_user_profile(user_id)

    async def get_display_name(self, user_id: UUID) -> Optional[str]:
        row = (
            await self._session.execute(
                select(User.full_name, Traveler.name.label("traveler_name"))
                .outerjoin(Traveler, Traveler.user_id == User.id)
                .where(User.id == user_id)
            )
        ).first()
        if row is None:
            return None
        return row.traveler_name or row.full_name
