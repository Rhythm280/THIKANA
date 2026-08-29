import uuid
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import String, Text, DateTime, ForeignKey, Enum as SQLEnum, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from geoalchemy2 import Geography

from app.models.base import Base
import enum


class PinCategory(str, enum.Enum):
    TIP = "tip"
    WARNING = "warning"
    NOTE = "note"


class Promise(Base):
    __tablename__ = "promises"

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
    category: Mapped[PinCategory] = mapped_column(
        # values_callable persists the member *values* ("tip"), which is what the
        # API contract exposes. Without it SQLAlchemy stores the member *names*
        # ("TIP") and rejects the contract's lowercase strings on bind.
        SQLEnum(
            PinCategory,
            native_enum=False,
            values_callable=lambda enum_cls: [member.value for member in enum_cls],
        ),
        nullable=False,
    )
    latitude: Mapped[float] = mapped_column(nullable=False)
    longitude: Mapped[float] = mapped_column(nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    location: Mapped[str] = mapped_column(String(255), nullable=False)
    author: Mapped[str] = mapped_column(String(255), nullable=False)
    author_id_external: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # Geospatial - PostGIS geography point
    coordinates: Mapped[str] = mapped_column(
        # spatial_index=False: the GIST index is declared explicitly in __table_args__.
        Geography(geometry_type="POINT", srid=4326, spatial_index=False),
        nullable=False,
    )

    # Relationships
    author_user: Mapped["User"] = relationship(
        "User",
        back_populates="promises",
        foreign_keys="Promise.author_id",
    )

    __table_args__ = (
        Index("ix_promises_author_id", "author_id"),
        Index("ix_promises_coordinates", "coordinates", postgresql_using="gist"),
        Index("ix_promises_category", "category"),
    )

    def __repr__(self) -> str:
        return f"<Promise(id={self.id}, title={self.title}, category={self.category})>"