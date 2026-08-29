"""Server-side geocoding.

Resolution order:

1. Places the app already knows — any row that carries a PostGIS point
   (promises, memories, experiences, cafe rooms, travelers).
2. A built-in gazetteer of the regions this product ships with.
3. An optional upstream Nominatim lookup, controlled by
   `GEOCODER_UPSTREAM_ENABLED`. Kept behind a lazy import so the app runs
   without `httpx` installed.

Unresolvable input raises `GeocodeNotFoundError` (HTTP 404), which is exactly
what the existing frontend client treats as "no match" in
`src/lib/api/promises.ts`.
"""

import logging
from typing import Optional

from app.core.config import settings
from app.core.exceptions import GeocodeNotFoundError, GeocodeTimeoutError
from app.repositories import GeocodeRepository
from app.schemas.geocode import GeocodeResponse
from app.services import GeocodeService

logger = logging.getLogger(__name__)

# Regions the app's own content lives in. Lowercase keys; matched after the
# database lookup so user-created places always take precedence.
BUILTIN_GAZETTEER: dict[str, tuple[float, float]] = {
    "jaipur": (26.9124, 75.7873),
    "jaipur, rajasthan": (26.9124, 75.7873),
    "rajasthan": (27.0238, 74.2179),
    "spiti": (32.2464, 78.0349),
    "spiti valley": (32.2464, 78.0349),
    "kaza": (32.2270, 78.0716),
    "kaza, spiti": (32.2270, 78.0716),
    "himachal pradesh": (31.1048, 77.1734),
    "manali": (32.2432, 77.1892),
    "leh": (34.1526, 77.5771),
    "ladakh": (34.2996, 78.2932),
    "rishikesh": (30.0869, 78.2676),
    "varanasi": (25.3176, 82.9739),
    "goa": (15.2993, 74.1240),
    "hampi": (15.3350, 76.4600),
    "munnar": (10.0889, 77.0595),
    "alleppey": (9.4981, 76.3388),
    "darjeeling": (27.0360, 88.2627),
    "shillong": (25.5788, 91.8933),
    "tawang": (27.5860, 91.8590),
    "mumbai": (19.0760, 72.8777),
    "delhi": (28.6139, 77.2090),
    "new delhi": (28.6139, 77.2090),
    "bengaluru": (12.9716, 77.5946),
    "udaipur": (24.5854, 73.7125),
    "jodhpur": (26.2389, 73.0243),
    "jaisalmer": (26.9157, 70.9083),
    "pushkar": (26.4899, 74.5511),
}


class GeocodeServiceImpl(GeocodeService):
    def __init__(self, geocode_repo: GeocodeRepository) -> None:
        self.geocode_repo = geocode_repo

    async def geocode_location(self, location: str) -> GeocodeResponse:
        query = (location or "").strip()
        if not query:
            raise GeocodeNotFoundError("A location is required.")

        known = await self.geocode_repo.find_coordinates_for_location(query)
        if known is not None:
            latitude, longitude = known
            return GeocodeResponse(latitude=latitude, longitude=longitude)

        builtin = BUILTIN_GAZETTEER.get(query.lower())
        if builtin is not None:
            latitude, longitude = builtin
            return GeocodeResponse(latitude=latitude, longitude=longitude)

        upstream = await self._geocode_upstream(query)
        if upstream is not None:
            return upstream

        raise GeocodeNotFoundError(
            "Could not resolve that location.", details={"location": query}
        )

    async def _geocode_upstream(self, query: str) -> Optional[GeocodeResponse]:
        """Optional external lookup. Skipped when disabled or httpx is absent."""
        if not settings.GEOCODER_UPSTREAM_ENABLED:
            return None

        try:
            import httpx  # imported lazily: optional dependency
        except ImportError:
            logger.warning(
                "Upstream geocoding is enabled but httpx is not installed; "
                "falling back to database and built-in gazetteer only."
            )
            return None

        params = {"format": "jsonv2", "limit": "1", "q": query}
        headers = {
            "Accept": "application/json",
            "User-Agent": settings.NOMINATIM_USER_AGENT,
        }
        try:
            async with httpx.AsyncClient(
                timeout=settings.NOMINATIM_TIMEOUT_SECONDS
            ) as client:
                response = await client.get(
                    settings.nominatim_search_url, params=params, headers=headers
                )
        except Exception as exc:  # network failure: never surface upstream detail
            logger.warning("Upstream geocoding failed: %s", type(exc).__name__)
            raise GeocodeTimeoutError("Geocoding service is unavailable.") from exc

        if response.status_code != 200:
            logger.warning("Upstream geocoder returned %s", response.status_code)
            return None

        try:
            payload = response.json()
        except ValueError:
            return None

        if not isinstance(payload, list) or not payload:
            return None
        first = payload[0]
        if not isinstance(first, dict):
            return None

        latitude, longitude = first.get("lat"), first.get("lon")
        if latitude is None or longitude is None:
            return None
        try:
            return GeocodeResponse(
                latitude=float(latitude), longitude=float(longitude)
            )
        except (TypeError, ValueError):
            return None
