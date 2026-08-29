"""Pure-Python geospatial helpers.

Deliberately free of SQLAlchemy/GeoAlchemy2 imports so they stay unit-testable
without database drivers installed. SQL-level spatial expressions live in
`app.repositories.geo_sql`.
"""

from dataclasses import dataclass
from typing import Optional

from app.core.exceptions import ValidationError

EARTH_RADIUS_KM = 6371.0088


@dataclass(frozen=True)
class BoundingBox:
    """Axis-aligned lat/lng box, as sent by the frontend map views."""

    north: float
    south: float
    east: float
    west: float


def validate_latitude(latitude: float, *, field: str = "latitude") -> float:
    if not -90.0 <= latitude <= 90.0:
        raise ValidationError(
            "Latitude must be between -90 and 90",
            details={"field_errors": {field: "must be between -90 and 90"}},
        )
    return float(latitude)


def validate_longitude(longitude: float, *, field: str = "longitude") -> float:
    if not -180.0 <= longitude <= 180.0:
        raise ValidationError(
            "Longitude must be between -180 and 180",
            details={"field_errors": {field: "must be between -180 and 180"}},
        )
    return float(longitude)


def validate_radius_km(radius_km: float, *, max_radius_km: float) -> float:
    if radius_km <= 0:
        raise ValidationError(
            "Radius must be greater than zero",
            details={"field_errors": {"radius_km": "must be greater than zero"}},
        )
    if radius_km > max_radius_km:
        raise ValidationError(
            f"Radius must not exceed {max_radius_km} km",
            details={"field_errors": {"radius_km": f"must not exceed {max_radius_km}"}},
        )
    return float(radius_km)


def parse_bounds(raw: Optional[str]) -> Optional[BoundingBox]:
    """Parse the contract's `bounds=north,south,east,west` query parameter."""
    if raw is None or not raw.strip():
        return None

    parts = [part.strip() for part in raw.split(",")]
    if len(parts) != 4:
        raise ValidationError(
            "bounds must be four comma-separated numbers: north,south,east,west",
            details={"field_errors": {"bounds": "expected north,south,east,west"}},
        )

    try:
        north, south, east, west = (float(part) for part in parts)
    except ValueError:
        raise ValidationError(
            "bounds must contain only numbers",
            details={"field_errors": {"bounds": "expected numeric values"}},
        ) from None

    for value in (north, south):
        validate_latitude(value, field="bounds")
    for value in (east, west):
        validate_longitude(value, field="bounds")

    if south > north:
        raise ValidationError(
            "bounds south must not be greater than north",
            details={"field_errors": {"bounds": "south must be <= north"}},
        )

    return BoundingBox(north=north, south=south, east=east, west=west)


def km_to_meters(km: float) -> float:
    return float(km) * 1000.0


def format_distance(meters: Optional[float]) -> Optional[str]:
    """Render a distance the way the frontend displays it (e.g. "0.8 km").

    Distances under a kilometre are rendered in metres so nearby travellers do
    not all collapse to "0.0 km".
    """
    if meters is None:
        return None
    if meters < 0:
        return None
    if meters < 1000:
        return f"{int(round(meters))} m"
    return f"{meters / 1000:.1f} km"


def format_coordinates_label(latitude: float, longitude: float) -> str:
    """Human-readable coordinate label, e.g. "26.92°N 75.21°E"."""
    lat_hemisphere = "N" if latitude >= 0 else "S"
    lng_hemisphere = "E" if longitude >= 0 else "W"
    return f"{abs(latitude):.2f}°{lat_hemisphere} {abs(longitude):.2f}°{lng_hemisphere}"


__all__ = [
    "EARTH_RADIUS_KM",
    "BoundingBox",
    "validate_latitude",
    "validate_longitude",
    "validate_radius_km",
    "parse_bounds",
    "km_to_meters",
    "format_distance",
    "format_coordinates_label",
]
