"""PostgreSQL implementation of GuestbookRepository."""

from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.guestbook import GuestbookEntry
from app.repositories import GuestbookRepository
from app.schemas.guestbook import GuestbookEntryResponse


class PostgresGuestbookRepository(GuestbookRepository):
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_guestbook_entries(
        self, user_id: UUID, *, page: int = 1, page_size: int = 20
    ) -> tuple[list[GuestbookEntryResponse], int]:
        predicate = GuestbookEntry.profile_owner_id == user_id

        total = await self._session.scalar(
            select(func.count()).select_from(GuestbookEntry).where(predicate)
        )
        rows = (
            await self._session.scalars(
                select(GuestbookEntry)
                .where(predicate)
                .order_by(GuestbookEntry.created_at.desc())
                .offset(max(page - 1, 0) * page_size)
                .limit(page_size)
            )
        ).all()

        entries = [
            GuestbookEntryResponse(
                id=row.id,
                name=row.name,
                avatar=row.avatar,
                location=row.location,
                date=row.date,
                message=row.message,
            )
            for row in rows
        ]
        return entries, int(total or 0)
