import uuid
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import String, DateTime, ForeignKey, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from geoalchemy2 import Geography

from app.models.base import Base


class Traveler(Base):
    __tablename__ = "travelers"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    # Display fields
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(100), nullable=False)
    location: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    avatar_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    # Profile stats
    journeys: Mapped[int] = mapped_column(default=0)
    places: Mapped[int] = mapped_column(default=0)
    paths_crossed: Mapped[int] = mapped_column(default=0)

    # Explore-specific
    distance: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    status: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)

    # Geospatial - PostGIS geography point
    coordinates: Mapped[Optional[str]] = mapped_column(
        # spatial_index=False: the GIST index is declared explicitly in __table_args__.
        Geography(geometry_type="POINT", srid=4326, spatial_index=False),
        nullable=True,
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

    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        back_populates="traveler_profile",
    )

    __table_args__ = (
        Index("ix_travelers_user_id", "user_id"),
        Index("ix_travelers_coordinates", "coordinates", postgresql_using="gist"),
        Index("ix_travelers_status", "status"),
    )

    def __repr__(self) -> str:
        return f"<Traveler(id={self.id}, name={self.name})>"