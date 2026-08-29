import uuid
from datetime import datetime, timezone
from typing import Optional, List

from sqlalchemy import (
    String,
    Text,
    DateTime,
    ForeignKey,
    Enum as SQLEnum,
    Index,
    Table,
    Column,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base
import enum


class ChatType(str, enum.Enum):
    GENERAL = "general"
    DIRECT = "direct"


class Message(Base):
    __tablename__ = "messages"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    chat_id: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    sender_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    text: Mapped[str] = mapped_column(Text, nullable=False)
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        index=True,
    )
    # Persisted flag kept for compatibility. The value returned in MessageResponse
    # is always computed per viewer as (sender_id == current_user_id).
    is_mine: Mapped[bool] = mapped_column(default=False)

    # Relationships
    sender: Mapped["User"] = relationship(
        "User",
        back_populates="sent_messages",
        foreign_keys="Message.sender_id",
    )

    __table_args__ = (
        Index("ix_messages_chat_id_timestamp", "chat_id", "timestamp"),
        Index("ix_messages_sender_id", "sender_id"),
    )

    def __repr__(self) -> str:
        return f"<Message(id={self.id}, chat_id={self.chat_id})>"


conversation_participants = Table(
    "conversation_participants",
    Base.metadata,
    Column(
        "conversation_id",
        UUID(as_uuid=True),
        ForeignKey("conversations.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "user_id",
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)


class Conversation(Base):
    __tablename__ = "conversations"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    # Public conversation identifier used by the API contract (e.g. "cafe-spiti").
    # Message.chat_id references this value.
    chat_id: Mapped[str] = mapped_column(
        String(255), unique=True, nullable=False, index=True
    )
    type: Mapped[ChatType] = mapped_column(
        # values_callable: persist "general"/"direct" (the contract's values)
        # rather than the member names "GENERAL"/"DIRECT". See Promise.category.
        SQLEnum(
            ChatType,
            native_enum=False,
            values_callable=lambda enum_cls: [member.value for member in enum_cls],
        ),
        nullable=False,
    )
    name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    avatar_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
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
    participants: Mapped[List["User"]] = relationship(
        "User",
        secondary=conversation_participants,
        back_populates="conversations_as_participant",
    )
    messages: Mapped[List["Message"]] = relationship(
        "Message",
        # Messages are linked by the public string chat_id rather than a surrogate
        # FK, so the join condition must be declared explicitly. viewonly keeps
        # persistence responsibility with Message itself.
        primaryjoin="Conversation.chat_id == foreign(Message.chat_id)",
        viewonly=True,
        order_by="Message.timestamp",
    )

    __table_args__ = (
        Index("ix_conversations_type", "type"),
    )

    def __repr__(self) -> str:
        return f"<Conversation(id={self.id}, type={self.type})>"