import uuid
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import String, Text, DateTime, ForeignKey, Integer, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from geoalchemy2 import Geography

from app.models.base import Base


class Memory(Base):
    __tablename__ = "memories"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    author_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    profile_owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    image_alt: Mapped[str] = mapped_column(String(500), nullable=False)
    location: Mapped[str] = mapped_column(String(255), nullable=False)
    traveler_name: Mapped[str] = mapped_column(String(255), nullable=False)
    traveler_role: Mapped[str] = mapped_column(String(100), nullable=False)
    story: Mapped[str] = mapped_column(Text, nullable=False)
    timestamp: Mapped[str] = mapped_column(String(100), nullable=False)
    paths_crossed: Mapped[int] = mapped_column(Integer, default=0)

    # Geospatial
    coordinates: Mapped[Optional[str]] = mapped_column(
        # spatial_index=False: the GIST index is declared explicitly in __table_args__.
        Geography(geometry_type="POINT", srid=4326, spatial_index=False),
        nullable=True,
    )
    is_active_proximity: Mapped[bool] = mapped_column(default=False)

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
    author: Mapped["User"] = relationship(
        "User",
        back_populates="memories",
        foreign_keys="Memory.author_id",
    )
    profile_owner: Mapped["User"] = relationship(
        "User",
        foreign_keys="Memory.profile_owner_id",
    )

    __table_args__ = (
        Index("ix_memories_author_id", "author_id"),
        Index("ix_memories_profile_owner_id", "profile_owner_id"),
        Index("ix_memories_coordinates", "coordinates", postgresql_using="gist"),
    )

    def __repr__(self) -> str:
        return f"<Memory(id={self.id}, location={self.location})>"