"""Guestbook entries left on a traveler's profile."""

from typing import List
from uuid import UUID

from app.repositories import GuestbookRepository
from app.schemas.guestbook import GuestbookEntryResponse
from app.services import GuestbookService


class GuestbookServiceImpl(GuestbookService):
    def __init__(self, guestbook_repo: GuestbookRepository) -> None:
        self.guestbook_repo = guestbook_repo

    async def get_guestbook_entries(
        self, user_id: UUID, *, page: int = 1, page_size: int = 20
    ) -> tuple[List[GuestbookEntryResponse], int]:
        return await self.guestbook_repo.get_guestbook_entries(
            user_id, page=page, page_size=page_size
        )
