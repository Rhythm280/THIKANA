import uuid
from datetime import datetime, timezone
from typing import Optional, List

from sqlalchemy import (
    String,
    DateTime,
    Index,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    # index=False: the ix_users_email index is declared explicitly in __table_args__.
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    hashed_password: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(100), nullable=False, default="Traveler")
    location: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    avatar_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    bio: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)

    # Stats
    journeys_count: Mapped[int] = mapped_column(default=0)
    places_count: Mapped[int] = mapped_column(default=0)
    paths_crossed_count: Mapped[int] = mapped_column(default=0)

    # Geolocation
    latitude: Mapped[Optional[float]] = mapped_column(nullable=True)
    longitude: Mapped[Optional[float]] = mapped_column(nullable=True)

    # Settings
    is_active: Mapped[bool] = mapped_column(default=True)
    is_verified: Mapped[bool] = mapped_column(default=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
    last_seen_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Relationships
    traveler_profile: Mapped["Traveler"] = relationship(
        "Traveler",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )
    memories: Mapped[List["Memory"]] = relationship(
        "Memory",
        back_populates="author",
        foreign_keys="Memory.author_id",
    )
    guestbook_entries_received: Mapped[List["GuestbookEntry"]] = relationship(
        "GuestbookEntry",
        back_populates="profile_owner",
        foreign_keys="GuestbookEntry.profile_owner_id",
    )
    guestbook_entries_written: Mapped[List["GuestbookEntry"]] = relationship(
        "GuestbookEntry",
        back_populates="author",
        foreign_keys="GuestbookEntry.author_id",
    )
    promises: Mapped[List["Promise"]] = relationship(
        "Promise",
        back_populates="author_user",
        foreign_keys="Promise.author_id",
    )
    experiences: Mapped[List["Experience"]] = relationship(
        "Experience",
        back_populates="author",
        foreign_keys="Experience.author_id",
    )
    sent_messages: Mapped[List["Message"]] = relationship(
        "Message",
        back_populates="sender",
        foreign_keys="Message.sender_id",
    )
    conversations_as_participant: Mapped[List["Conversation"]] = relationship(
        "Conversation",
        secondary="conversation_participants",
        back_populates="participants",
    )

    __table_args__ = (
        Index("ix_users_email", "email"),
        Index("ix_users_location", "location"),
        Index("ix_users_is_active", "is_active"),
    )

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email={self.email}, name={self.full_name})>"