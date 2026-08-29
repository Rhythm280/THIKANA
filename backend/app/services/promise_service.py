"""Promise board: map pins with owner-only deletion."""

from typing import List, Optional
from uuid import UUID

from app.core.exceptions import ForbiddenError, NotFoundError
from app.core.geo import BoundingBox
from app.repositories import PromiseRepository, UserRepository
from app.schemas.promise import PromiseCreateRequest, PromiseResponse
from app.services import GeocodeService, PromiseService


class PromiseServiceImpl(PromiseService):
    """Pins are geocoded server-side and always attributed to the caller."""

    def __init__(
        self,
        promise_repo: PromiseRepository,
        user_repo: UserRepository,
        geocode_service: GeocodeService,
    ) -> None:
        self.promise_repo = promise_repo
        self.user_repo = user_repo
        self.geocode_service = geocode_service

    async def get_all_pins(
        self,
        *,
        category_filter: str = "all",
        bounds: Optional[BoundingBox] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[PromiseResponse], int]:
        return await self.promise_repo.get_promises(
            category_filter=category_filter,
            bounds=bounds,
            page=page,
            page_size=page_size,
        )

    async def get_pin_by_id(self, pin_id: UUID) -> PromiseResponse:
        pin = await self.promise_repo.get_promise_by_id(pin_id)
        if pin is None:
            raise NotFoundError("Promise not found.")
        return pin

    async def create_pin(
        self, pin_data: PromiseCreateRequest, *, author_id: UUID
    ) -> PromiseResponse:
        # Coordinates are derived from the location string on the server, so a
        # client cannot place a pin at coordinates that contradict its label.
        coordinates = await self.geocode_service.geocode_location(pin_data.location)
        author_name = await self.user_repo.get_display_name(author_id)
        if author_name is None:
            raise NotFoundError("Author profile not found.")

        return await self.promise_repo.create_promise(
            pin_data,
            author_id=author_id,
            author_name=author_name,
            latitude=coordinates.latitude,
            longitude=coordinates.longitude,
        )

    async def delete_pin(self, pin_id: UUID, *, requester_id: UUID) -> None:
        pin = await self.promise_repo.get_promise_by_id(pin_id)
        if pin is None:
            raise NotFoundError("Promise not found.")
        # Ownership check against the persisted author_id — never a client value.
        if pin.author_id is None or pin.author_id != requester_id:
            raise ForbiddenError("Only the author can delete this promise.")
        await self.promise_repo.delete_promise(pin_id)

    async def get_pins_by_category(
        self, category: str, *, page: int = 1, page_size: int = 20
    ) -> tuple[List[PromiseResponse], int]:
        return await self.promise_repo.get_promises_by_category(
            category, page=page, page_size=page_size
        )
