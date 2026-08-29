import uuid
from datetime import datetime, timezone

from sqlalchemy import String, Text, DateTime, ForeignKey, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class GuestbookEntry(Base):
    __tablename__ = "guestbook_entries"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    profile_owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    author_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    avatar: Mapped[str] = mapped_column(String(10), nullable=False)
    location: Mapped[str] = mapped_column(String(255), nullable=False)
    date: Mapped[str] = mapped_column(String(100), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )

    # Relationships
    profile_owner: Mapped["User"] = relationship(
        "User",
        back_populates="guestbook_entries_received",
        foreign_keys="GuestbookEntry.profile_owner_id",
    )
    author: Mapped["User"] = relationship(
        "User",
        back_populates="guestbook_entries_written",
        foreign_keys="GuestbookEntry.author_id",
    )

    __table_args__ = (
        Index("ix_guestbook_entries_profile_owner_id", "profile_owner_id"),
        Index("ix_guestbook_entries_author_id", "author_id"),
    )

    def __repr__(self) -> str:
        return f"<GuestbookEntry(id={self.id}, profile_owner={self.profile_owner_id})>"