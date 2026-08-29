"""PostgreSQL implementation of ExperienceRepository."""

from typing import Optional
from uuid import UUID

from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.experience import Experience
from app.models.traveler import Traveler
from app.models.user import User
from app.repositories import ExperienceRepository
from app.schemas.experience import ExperienceResponse
from app.schemas.traveler import TravelerProfileResponse


def _experiences_query() -> Select:
    """Experiences joined to their author (traveler row preferred)."""
    return (
        select(
            Experience.id,
            Experience.title,
            Experience.location,
            Experience.coordinates_str,
            Experience.excerpt,
            Experience.content,
            Experience.read_time,
            Experience.image_url,
            Experience.tags,
            Experience.upvotes,
            Experience.bookmarked,
            Experience.created_at,
            Experience.author_id,
            func.coalesce(Traveler.name, User.full_name).label("author_name"),
            func.coalesce(Traveler.role, User.role).label("author_role"),
            func.coalesce(Traveler.location, User.location).label("author_location"),
            func.coalesce(Traveler.avatar_url, User.avatar_url).label("author_avatar"),
            Traveler.status.label("author_status"),
            func.coalesce(Traveler.journeys, User.journeys_count).label(
                "author_journeys"
            ),
            func.coalesce(Traveler.places, User.places_count).label("author_places"),
            func.coalesce(Traveler.paths_crossed, User.paths_crossed_count).label(
                "author_paths"
            ),
            User.created_at.label("author_created_at"),
            User.updated_at.label("author_updated_at"),
        )
        .join(User, User.id == Experience.author_id)
        .outerjoin(Traveler, Traveler.user_id == Experience.author_id)
    )


def _to_response(row) -> ExperienceResponse:
    author = TravelerProfileResponse(
        id=row.author_id,
        name=row.author_name,
        role=row.author_role,
        location=row.author_location,
        avatar_url=row.author_avatar,
        status=row.author_status if row.author_status in ("online", "away") else None,
        journeys=row.author_journeys or 0,
        places=row.author_places or 0,
        paths=row.author_paths or 0,
        created_at=row.author_created_at,
        updated_at=row.author_updated_at,
    )
    return ExperienceResponse(
        id=row.id,
        title=row.title,
        location=row.location,
        coordinates=row.coordinates_str,
        excerpt=row.excerpt,
        content=list(row.content or []),
        author=author,
        read_time=row.read_time,
        image_url=row.image_url,
        tags=list(row.tags or []),
        upvotes=row.upvotes,
        bookmarked=row.bookmarked,
        created_at=row.created_at,
    )


class PostgresExperienceRepository(ExperienceRepository):
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_experiences(
        self,
        *,
        page: int = 1,
        page_size: int = 20,
        tag: Optional[str] = None,
        author_id: Optional[UUID] = None,
    ) -> tuple[list[ExperienceResponse], int]:
        query = _experiences_query()
        count_query = select(func.count()).select_from(Experience)

        if tag is not None:
            # ARRAY containment via the driver's parameter binding, not string SQL.
            predicate = Experience.tags.any(tag)
            query = query.where(predicate)
            count_query = count_query.where(predicate)
        if author_id is not None:
            query = query.where(Experience.author_id == author_id)
            count_query = count_query.where(Experience.author_id == author_id)

        total = await self._session.scalar(count_query)
        rows = (
            await self._session.execute(
                query.order_by(Experience.created_at.desc())
                .offset(max(page - 1, 0) * page_size)
                .limit(page_size)
            )
        ).all()
        return [_to_response(row) for row in rows], int(total or 0)

    async def get_experience_by_id(
        self, experience_id: UUID
    ) -> Optional[ExperienceResponse]:
        row = (
            await self._session.execute(
                _experiences_query().where(Experience.id == experience_id)
            )
        ).first()
        return _to_response(row) if row is not None else None

    async def get_featured_experience(self) -> Optional[ExperienceResponse]:
        """Most-upvoted experience, newest wins ties."""
        row = (
            await self._session.execute(
                _experiences_query()
                .order_by(Experience.upvotes.desc(), Experience.created_at.desc())
                .limit(1)
            )
        ).first()
        return _to_response(row) if row is not None else None
