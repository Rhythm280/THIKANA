from datetime import datetime
from typing import List, Literal, Optional
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import PaginatedResponse
from app.schemas.traveler import TravelerResponse, TravelerStatus

ChatType = Literal["general", "direct"]


class MessageResponse(BaseModel):
    id: UUID
    chat_id: str
    sender_id: UUID
    sender_name: str
    sender_avatar: Optional[str] = None
    text: str
    timestamp: datetime
    is_mine: bool
    sender_status: Optional[TravelerStatus] = None


# Domain alias: the service and repository interfaces refer to the message
# entity as ChatMessage, mirroring the frontend's canonical type name.
ChatMessage = MessageResponse


class MessageCreateRequest(BaseModel):
    chat_id: str = Field(..., min_length=1, max_length=255)
    text: str = Field(..., min_length=1, max_length=4000)


class ConversationSummary(BaseModel):
    chat_id: str
    type: ChatType
    name: str
    avatar_url: Optional[str] = None
    last_message: Optional[MessageResponse] = None
    unread_count: int = 0
    participants: List[TravelerResponse] = Field(default_factory=list)


PaginatedMessageResponse = PaginatedResponse[MessageResponse]
PaginatedConversationResponse = PaginatedResponse[ConversationSummary]

__all__ = [
    "ChatType",
    "MessageResponse",
    "ChatMessage",
    "MessageCreateRequest",
    "ConversationSummary",
    "PaginatedMessageResponse",
    "PaginatedConversationResponse",
]
