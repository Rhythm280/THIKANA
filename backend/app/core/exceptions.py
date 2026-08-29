"""Domain exceptions.

Services and repositories raise these; the API layer is the only place that
knows about HTTP. Every exception carries a contract error code from
`app.schemas.common.ErrorCodes`, and only carries detail that is safe to return
to a client — raw driver/SQL errors are never wrapped into `details`.
"""

from typing import Any, Optional

from app.schemas.common import ErrorCodes


class AppError(Exception):
    """Base class for all expected application errors."""

    code: str = ErrorCodes.INTERNAL_ERROR
    status_code: int = 500
    message: str = "An unexpected error occurred"

    def __init__(
        self,
        message: Optional[str] = None,
        *,
        details: Optional[dict[str, Any]] = None,
    ) -> None:
        self.message = message or self.message
        self.details = details
        super().__init__(self.message)


class ValidationError(AppError):
    code = ErrorCodes.VALIDATION_ERROR
    status_code = 400
    message = "Invalid request parameters"


class UnauthorizedError(AppError):
    code = ErrorCodes.UNAUTHORIZED
    status_code = 401
    message = "Authentication required"


class ForbiddenError(AppError):
    code = ErrorCodes.FORBIDDEN
    status_code = 403
    message = "You do not have permission to perform this action"


class NotFoundError(AppError):
    code = ErrorCodes.NOT_FOUND
    status_code = 404
    message = "Resource not found"


class ConflictError(AppError):
    code = ErrorCodes.CONFLICT
    status_code = 409
    message = "Resource conflict"


class RateLimitedError(AppError):
    code = ErrorCodes.RATE_LIMITED
    status_code = 429
    message = "Too many requests"


class GeocodeNotFoundError(AppError):
    code = ErrorCodes.GEOCODE_NOT_FOUND
    status_code = 404
    message = "Location could not be geocoded"


class GeocodeTimeoutError(AppError):
    code = ErrorCodes.GEOCODE_TIMEOUT
    status_code = 504
    message = "Geocoding provider timed out"


class ConfigurationError(AppError):
    """Raised when a required environment variable is missing.

    The message names the missing variable but never its value.
    """

    code = ErrorCodes.INTERNAL_ERROR
    status_code = 500
    message = "Server is not configured correctly"


class DatabaseUnavailableError(AppError):
    """Raised when the database cannot be reached. Never carries driver detail."""

    code = ErrorCodes.INTERNAL_ERROR
    status_code = 503
    message = "Database is temporarily unavailable"


__all__ = [
    "AppError",
    "ValidationError",
    "UnauthorizedError",
    "ForbiddenError",
    "NotFoundError",
    "ConflictError",
    "RateLimitedError",
    "GeocodeNotFoundError",
    "GeocodeTimeoutError",
    "ConfigurationError",
    "DatabaseUnavailableError",
]
