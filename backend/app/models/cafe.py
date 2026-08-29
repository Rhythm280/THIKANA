import uuid
from datetime import datetime, timezone

from sqlalchemy import String, DateTime, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column
from geoalchemy2 import Geography

from app.models.base import Base


class CafeRoom(Base):
    __tablename__ = "cafe_rooms"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    location: Mapped[str] = mapped_column(String(255), nullable=False)
    travelers_nearby: Mapped[int] = mapped_column(default=0)
    radius_km: Mapped[float] = mapped_column(default=10.0)

    # Geospatial
    center_coordinates: Mapped[str] = mapped_column(
        # spatial_index=False: the GIST index is declared explicitly in __table_args__.
        Geography(geometry_type="POINT", srid=4326, spatial_index=False),
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    __table_args__ = (
        Index("ix_cafe_rooms_center_coordinates", "center_coordinates", postgresql_using="gist"),
    )

    def __repr__(self) -> str:
        return f"<CafeRoom(id={self.id}, name={self.name})>"