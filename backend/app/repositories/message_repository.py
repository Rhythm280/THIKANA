"""PostgreSQL implementation of MessageRepository.

Chat identity in the API contract is the public string ``chat_id`` (e.g.
``"cafe-spiti"``), which lives on ``Conversation.chat_id`` and is denormalised
onto every ``Message``. Visibility rules:

* ``general`` conversations are readable/writable by any authenticated user.
* ``direct`` conversations are restricted to rows in ``conversation_participants``.

``is_mine`` is never read from the persisted column — it is always computed for
the requesting viewer, so two users reading the same row get correct values.
"""

from typing import Optional
from uuid import UUID

from sqlalchemy import Select, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.message import ChatType, Conversation, Message, conversation_participants
from app.models.traveler import Traveler
from app.models.user import User
from app.repositories import MessageRepository
from app.schemas.message import ConversationSummary, MessageResponse
from app.schemas.traveler import TravelerResponse

# Upper bound on how many messages each chat contributes to the initial payload.
INITIAL_MESSAGES_PER_CHAT = 50


def _messages_query() -> Select:
    """Messages enriched with sender identity (traveler row preferred)."""
    return (
        select(
            Message.id,
            Message.chat_id,
            Message.sender_id,
            Message.text,
            Message.timestamp,
            func.coalesce(Traveler.name, User.full_name).label("sender_name"),
            func.coalesce(Traveler.avatar_url, User.avatar_url).label("sender_avatar"),
            Traveler.status.label("sender_status"),
        )
        .join(User, User.id == Message.sender_id)
        .outerjoin(Traveler, Traveler.user_id == Message.sender_id)
    )


def _to_response(row, viewer_id: Optional[UUID]) -> MessageResponse:
    return MessageResponse(
        id=row.id,
        chat_id=row.chat_id,
        sender_id=row.sender_id,
        sender_name=row.sender_name,
        sender_avatar=row.sender_avatar,
        text=row.text,
        timestamp=row.timestamp,
        is_mine=viewer_id is not None and row.sender_id == viewer_id,
        sender_status=row.sender_status
        if row.sender_status in ("online", "away")
        else None,
    )


class PostgresMessageRepository(MessageRepository):
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    # -- visibility helpers -------------------------------------------------

    def _visible_conversations(self, user_id: UUID):
        """Conversations the user may read: general rooms plus their own DMs."""
        member_of = select(conversation_participants.c.conversation_id).where(
            conversation_participants.c.user_id == user_id
        )
        return or_(
            Conversation.type == ChatType.GENERAL,
            Conversation.id.in_(member_of),
        )

    async def is_chat_participant(self, chat_id: str, user_id: UUID) -> bool:
        conversation = (
            await self._session.execute(
                select(Conversation.id, Conversation.type).where(
                    Conversation.chat_id == chat_id
                )
            )
        ).first()
        if conversation is None:
            return False
        if conversation.type == ChatType.GENERAL:
            return True

        member = await self._session.scalar(
            select(func.count())
            .select_from(conversation_participants)
            .where(
                conversation_participants.c.conversation_id == conversation.id,
                conversation_participants.c.user_id == user_id,
            )
        )
        return bool(member)

    # -- reads --------------------------------------------------------------

    async def get_initial_messages(
        self, viewer_id: Optional[UUID] = None
    ) -> dict[str, list[MessageResponse]]:
        if viewer_id is None:
            chat_ids_query = select(Conversation.chat_id).where(
                Conversation.type == ChatType.GENERAL
            )
        else:
            chat_ids_query = select(Conversation.chat_id).where(
                self._visible_conversations(viewer_id)
            )

        chat_ids = list((await self._session.scalars(chat_ids_query)).all())
        if not chat_ids:
            return {}

        ranked = (
            _messages_query()
            .where(Message.chat_id.in_(chat_ids))
            .add_columns(
                func.row_number()
                .over(
                    partition_by=Message.chat_id,
                    order_by=Message.timestamp.desc(),
                )
                .label("rank")
            )
            .subquery()
        )
        rows = (
            await self._session.execute(
                select(ranked)
                .where(ranked.c.rank <= INITIAL_MESSAGES_PER_CHAT)
                .order_by(ranked.c.chat_id, ranked.c.timestamp)
            )
        ).all()

        grouped: dict[str, list[MessageResponse]] = {chat_id: [] for chat_id in chat_ids}
        for row in rows:
            grouped[row.chat_id].append(_to_response(row, viewer_id))
        return grouped

    async def get_messages_for_chat(
        self,
        chat_id: str,
        viewer_id: Optional[UUID] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[MessageResponse], int]:
        total = await self._session.scalar(
            select(func.count()).select_from(Message).where(Message.chat_id == chat_id)
        )
        rows = (
            await self._session.execute(
                _messages_query()
                .where(Message.chat_id == chat_id)
                .order_by(Message.timestamp.desc())
                .offset(max(page - 1, 0) * page_size)
                .limit(page_size)
            )
        ).all()
        # Newest-first on the wire is the pagination order; the chat view renders
        # oldest-first, so hand back the page in chronological order.
        messages = [_to_response(row, viewer_id) for row in reversed(rows)]
        return messages, int(total or 0)

    async def get_conversations(
        self, user_id: UUID, page: int = 1, page_size: int = 20
    ) -> tuple[list[ConversationSummary], int]:
        predicate = self._visible_conversations(user_id)

        total = await self._session.scalar(
            select(func.count()).select_from(Conversation).where(predicate)
        )
        conversations = list(
            (
                await self._session.scalars(
                    select(Conversation)
                    .where(predicate)
                    .order_by(Conversation.updated_at.desc())
                    .offset(max(page - 1, 0) * page_size)
                    .limit(page_size)
                )
            ).all()
        )
        if not conversations:
            return [], int(total or 0)

        chat_ids = [conversation.chat_id for conversation in conversations]
        conversation_ids = [conversation.id for conversation in conversations]

        last_messages = await self._latest_message_per_chat(chat_ids, user_id)
        participants = await self._participants_per_conversation(conversation_ids)

        summaries = [
            ConversationSummary(
                chat_id=conversation.chat_id,
                type=conversation.type.value
                if hasattr(conversation.type, "value")
                else conversation.type,
                name=conversation.name or conversation.chat_id,
                avatar_url=conversation.avatar_url,
                last_message=last_messages.get(conversation.chat_id),
                # Read receipts are not part of the Phase 4 schema; the contract
                # keeps the field so the UI shape stays stable.
                unread_count=0,
                participants=participants.get(conversation.id, []),
            )
            for conversation in conversations
        ]
        return summaries, int(total or 0)

    async def _latest_message_per_chat(
        self, chat_ids: list[str], viewer_id: Optional[UUID]
    ) -> dict[str, MessageResponse]:
        ranked = (
            _messages_query()
            .where(Message.chat_id.in_(chat_ids))
            .add_columns(
                func.row_number()
                .over(
                    partition_by=Message.chat_id,
                    order_by=Message.timestamp.desc(),
                )
                .label("rank")
            )
            .subquery()
        )
        rows = (
            await self._session.execute(select(ranked).where(ranked.c.rank == 1))
        ).all()
        return {row.chat_id: _to_response(row, viewer_id) for row in rows}

    async def _participants_per_conversation(
        self, conversation_ids: list[UUID]
    ) -> dict[UUID, list[TravelerResponse]]:
        rows = (
            await self._session.execute(
                select(
                    conversation_participants.c.conversation_id.label("conversation_id"),
                    User.id.label("user_id"),
                    func.coalesce(Traveler.name, User.full_name).label("name"),
                    func.coalesce(Traveler.role, User.role).label("role"),
                    func.coalesce(Traveler.location, User.location).label("location"),
                    func.coalesce(Traveler.avatar_url, User.avatar_url).label(
                        "avatar_url"
                    ),
                    Traveler.status.label("status"),
                )
                .join(User, User.id == conversation_participants.c.user_id)
                .outerjoin(Traveler, Traveler.user_id == User.id)
                .where(
                    conversation_participants.c.conversation_id.in_(conversation_ids)
                )
            )
        ).all()

        grouped: dict[UUID, list[TravelerResponse]] = {}
        for row in rows:
            grouped.setdefault(row.conversation_id, []).append(
                TravelerResponse(
                    id=row.user_id,
                    name=row.name,
                    role=row.role,
                    location=row.location,
                    avatar_url=row.avatar_url,
                    status=row.status if row.status in ("online", "away") else None,
                )
            )
        return grouped

    # -- writes -------------------------------------------------------------

    async def send_message(
        self, chat_id: str, sender_id: UUID, text: str
    ) -> MessageResponse:
        """Persist a message. `sender_id` comes from the authenticated principal."""
        message = Message(chat_id=chat_id, sender_id=sender_id, text=text)
        self._session.add(message)
        await self._session.commit()

        row = (
            await self._session.execute(
                _messages_query().where(Message.id == message.id)
            )
        ).first()
        return _to_response(row, sender_id)
