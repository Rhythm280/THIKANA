"""PostGIS expression helpers.

These are the only place raw spatial SQL functions appear. Coordinates cross the
repository boundary as plain floats, so PostGIS types never leak into services,
schemas or the frontend (api-contract.md §5).

All values are passed as bound parameters — no SQL is built by string
interpolation.
"""

from typing import Any

from geoalchemy2 import Geography, Geometry
from sqlalchemy import Float, cast, func

from app.core.geo import BoundingBox, km_to_meters

SRID = 4326


def point_geography(latitude: float, longitude: float) -> Any:
    """A `geography(Point, 4326)` value for the given coordinates.

    Note the axis order: `ST_MakePoint` takes (x=longitude, y=latitude).
    """
    return cast(
        func.ST_SetSRID(func.ST_MakePoint(longitude, latitude), SRID),
        Geography(geometry_type="POINT", srid=SRID),
    )


def latitude_of(column: Any) -> Any:
    """Extract latitude (Y) from a geography column as a float."""
    return cast(func.ST_Y(cast(column, Geometry)), Float)


def longitude_of(column: Any) -> Any:
    """Extract longitude (X) from a geography column as a float."""
    return cast(func.ST_X(cast(column, Geometry)), Float)


def distance_meters(column: Any, latitude: float, longitude: float) -> Any:
    """`ST_Distance` on geography — returns metres."""
    return func.ST_Distance(column, point_geography(latitude, longitude))


def within_radius(column: Any, latitude: float, longitude: float, radius_km: float) -> Any:
    """`ST_DWithin` predicate; uses the column's GIST index."""
    return func.ST_DWithin(
        column, point_geography(latitude, longitude), km_to_meters(radius_km)
    )


def within_bounds(column: Any, bounds: BoundingBox) -> Any:
    """`ST_Intersects` against the map viewport envelope."""
    envelope = func.ST_MakeEnvelope(
        bounds.west, bounds.south, bounds.east, bounds.north, SRID
    )
    return func.ST_Intersects(cast(column, Geometry), envelope)


__all__ = [
    "SRID",
    "point_geography",
    "latitude_of",
    "longitude_of",
    "distance_meters",
    "within_radius",
    "within_bounds",
]
