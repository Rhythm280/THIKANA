import uuid
from datetime import datetime, timezone
from typing import Optional, List

from sqlalchemy import (
    String,
    Text,
    DateTime,
    ForeignKey,
    Integer,
    ARRAY,
    Index,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from geoalchemy2 import Geography

from app.models.base import Base


class Experience(Base):
    __tablename__ = "experiences"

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

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    location: Mapped[str] = mapped_column(String(255), nullable=False)
    coordinates_str: Mapped[str] = mapped_column(String(100), nullable=False)
    excerpt: Mapped[str] = mapped_column(Text, nullable=False)
    content: Mapped[List[str]] = mapped_column(ARRAY(Text), default=[])
    read_time: Mapped[str] = mapped_column(String(50), nullable=False)
    image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    tags: Mapped[List[str]] = mapped_column(ARRAY(String(100)), default=[])
    upvotes: Mapped[int] = mapped_column(Integer, default=0)
    bookmarked: Mapped[bool] = mapped_column(default=False)

    # Geospatial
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
    author: Mapped["User"] = relationship(
        "User",
        back_populates="experiences",
        foreign_keys="Experience.author_id",
    )

    __table_args__ = (
        Index("ix_experiences_author_id", "author_id"),
        Index("ix_experiences_coordinates", "coordinates", postgresql_using="gist"),
        Index("ix_experiences_created_at", "created_at"),
    )

    def __repr__(self) -> str:
        return f"<Experience(id={self.id}, title={self.title})>"