from typing import Any, Generic, List, Optional, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class Coordinates(BaseModel):
    """Domain-level coordinate pair. PostGIS geometry never crosses this boundary."""

    latitude: float
    longitude: float


class PaginatedResponse(BaseModel, Generic[T]):
    data: List[T]
    total: int
    page: int
    page_size: int
    has_more: bool

    @classmethod
    def build(
        cls, items: List[T], total: int, page: int, page_size: int
    ) -> "PaginatedResponse[T]":
        """Wrap a `(items, total)` repository result in the contract envelope."""
        return cls(
            data=items,
            total=total,
            page=page,
            page_size=page_size,
            has_more=compute_has_more(total, page, page_size),
        )


class ApiError(BaseModel):
    code: str
    message: str
    details: Optional[dict[str, Any]] = None


class ApiErrorResponse(BaseModel):
    error: ApiError


class ErrorCodes:
    VALIDATION_ERROR = "VALIDATION_ERROR"
    UNAUTHORIZED = "UNAUTHORIZED"
    FORBIDDEN = "FORBIDDEN"
    NOT_FOUND = "NOT_FOUND"
    CONFLICT = "CONFLICT"
    RATE_LIMITED = "RATE_LIMITED"
    INTERNAL_ERROR = "INTERNAL_ERROR"
    GEOCODE_NOT_FOUND = "GEOCODE_NOT_FOUND"
    GEOCODE_TIMEOUT = "GEOCODE_TIMEOUT"


def compute_has_more(total: int, page: int, page_size: int) -> bool:
    """True when at least one more record exists beyond the current page."""
    if page_size <= 0 or page <= 0:
        return False
    return page * page_size < total
