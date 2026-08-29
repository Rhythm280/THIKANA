"""PostgreSQL/PostGIS implementation of PromiseRepository."""

from typing import Optional
from uuid import UUID

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.geo import BoundingBox
from app.models.promise import Promise
from app.repositories import PromiseRepository
from app.repositories.geo_sql import point_geography, within_bounds
from app.schemas.promise import PromiseCreateRequest, PromiseResponse


def _to_response(row: Promise) -> PromiseResponse:
    return PromiseResponse(
        id=row.id,
        title=row.title,
        category=row.category.value if hasattr(row.category, "value") else row.category,
        latitude=row.latitude,
        longitude=row.longitude,
        description=row.description,
        location=row.location,
        author=row.author,
        author_id=row.author_id,
        created_at=row.created_at,
    )


class PostgresPromiseRepository(PromiseRepository):
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_promises(
        self,
        *,
        category_filter: str = "all",
        bounds: Optional[BoundingBox] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[PromiseResponse], int]:
        query = select(Promise)
        count_query = select(func.count()).select_from(Promise)

        if category_filter and category_filter != "all":
            query = query.where(Promise.category == category_filter)
            count_query = count_query.where(Promise.category == category_filter)

        if bounds is not None:
            predicate = within_bounds(Promise.coordinates, bounds)
            query = query.where(predicate)
            count_query = count_query.where(predicate)

        total = await self._session.scalar(count_query)
        rows = (
            await self._session.scalars(
                query.order_by(Promise.created_at.desc())
                .offset(max(page - 1, 0) * page_size)
                .limit(page_size)
            )
        ).all()
        return [_to_response(row) for row in rows], int(total or 0)

    async def get_promise_by_id(self, promise_id: UUID) -> Optional[PromiseResponse]:
        row = await self._session.get(Promise, promise_id)
        return _to_response(row) if row is not None else None

    async def create_promise(
        self,
        data: PromiseCreateRequest,
        *,
        author_id: UUID,
        author_name: str,
        latitude: float,
        longitude: float,
    ) -> PromiseResponse:
        promise = Promise(
            author_id=author_id,
            author=author_name,
            title=data.title,
            category=data.category,
            description=data.description,
            location=data.location,
            latitude=latitude,
            longitude=longitude,
            coordinates=point_geography(latitude, longitude),
        )
        self._session.add(promise)
        await self._session.commit()
        await self._session.refresh(promise)
        return _to_response(promise)

    async def delete_promise(self, promise_id: UUID) -> None:
        await self._session.execute(delete(Promise).where(Promise.id == promise_id))
        await self._session.commit()

    async def get_promises_by_category(
        self, category: str, *, page: int = 1, page_size: int = 20
    ) -> tuple[list[PromiseResponse], int]:
        return await self.get_promises(
            category_filter=category, page=page, page_size=page_size
        )
