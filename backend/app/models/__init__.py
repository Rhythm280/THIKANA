"""Model package.

Importing this package registers every table on `Base.metadata`, which is what
Alembic autogeneration compares against the live database. Add new models here
or they will be invisible to migrations.
"""

from app.models.base import Base
from app.models.cafe import CafeRoom
from app.models.experience import Experience
from app.models.guestbook import GuestbookEntry
from app.models.memory import Memory
from app.models.message import Conversation, Message, conversation_participants
from app.models.promise import Promise
from app.models.traveler import Traveler
from app.models.user import User

__all__ = [
    "Base",
    "User",
    "Traveler",
    "Memory",
    "Promise",
    "Experience",
    "Message",
    "Conversation",
    "conversation_participants",
    "GuestbookEntry",
    "CafeRoom",
]
