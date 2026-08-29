"""Initial THIKANA schema.

Create-only: every statement either creates a new object or is guarded by an
existence check. Nothing here drops, truncates, resets or rewrites an existing
object, so applying it to a Supabase database that already holds data is safe —
it fails loudly on a name collision instead of overwriting anything.

PostGIS is enabled only if it is not already installed. Supabase ships PostGIS
pre-installed, in which case the extension step is a no-op and no elevated
privilege is required.

The DDL below is kept equivalent to `Base.metadata.create_all()`: constraints
are unnamed (PostgreSQL supplies its usual `_pkey`/`_key`/`_fkey` names) and
there is no index that the models do not declare, so a later
`alembic revision --autogenerate` against a database at this revision produces
an empty diff.

Columns carry `server_default` where the ORM carries a Python-side default. The
ORM never relies on it, but it keeps seed data and hand-written INSERTs valid.
Alembic's `compare_server_default` is off (see migrations/env.py), so these do
not register as drift either.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-08-23

"""

from typing import Sequence, Union

import geoalchemy2
import sqlalchemy as sa
from alembic import context, op
from sqlalchemy.dialects import postgresql

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


NOW = sa.text("now()")


def _uuid() -> postgresql.UUID:
    return postgresql.UUID(as_uuid=True)


def _point() -> geoalchemy2.Geography:
    """POINT/4326 geography column.

    `spatial_index=False` because every GIST index is declared explicitly below;
    letting GeoAlchemy2 emit its own would add a second, differently named index
    that the models do not know about.
    """
    return geoalchemy2.Geography(
        geometry_type="POINT", srid=4326, spatial_index=False
    )


def _ensure_postgis() -> None:
    if context.is_offline_mode():
        # No live connection to interrogate in --sql mode; the IF NOT EXISTS
        # guard makes the emitted statement safe to replay.
        op.execute("CREATE EXTENSION IF NOT EXISTS postgis")
        return

    already_installed = (
        op.get_bind()
        .execute(sa.text("SELECT 1 FROM pg_extension WHERE extname = 'postgis'"))
        .scalar()
    )
    if already_installed:
        return
    op.execute("CREATE EXTENSION IF NOT EXISTS postgis")


def upgrade() -> None:
    _ensure_postgis()

    op.create_table(
        "users",
        sa.Column("id", _uuid(), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("hashed_password", sa.String(length=255), nullable=False),
        sa.Column("full_name", sa.String(length=255), nullable=False),
        sa.Column(
            "role",
            sa.String(length=100),
            nullable=False,
            server_default=sa.text("'Traveler'"),
        ),
        sa.Column("location", sa.String(length=255), nullable=True),
        sa.Column("avatar_url", sa.String(length=500), nullable=True),
        sa.Column("bio", sa.String(length=1000), nullable=True),
        sa.Column(
            "journeys_count", sa.Integer(), nullable=False, server_default=sa.text("0")
        ),
        sa.Column(
            "places_count", sa.Integer(), nullable=False, server_default=sa.text("0")
        ),
        sa.Column(
            "paths_crossed_count",
            sa.Integer(),
            nullable=False,
            server_default=sa.text("0"),
        ),
        sa.Column("latitude", sa.Float(), nullable=True),
        sa.Column("longitude", sa.Float(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column(
            "is_verified", sa.Boolean(), nullable=False, server_default=sa.false()
        ),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.Column("last_seen_at", sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("email"),
    )
    op.create_index("ix_users_email", "users", ["email"])
    op.create_index("ix_users_location", "users", ["location"])
    op.create_index("ix_users_is_active", "users", ["is_active"])

    op.create_table(
        "travelers",
        sa.Column("id", _uuid(), nullable=False),
        sa.Column("user_id", _uuid(), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("role", sa.String(length=100), nullable=False),
        sa.Column("location", sa.String(length=255), nullable=True),
        sa.Column("avatar_url", sa.String(length=500), nullable=True),
        sa.Column("journeys", sa.Integer(), nullable=False, server_default=sa.text("0")),
        sa.Column("places", sa.Integer(), nullable=False, server_default=sa.text("0")),
        sa.Column(
            "paths_crossed", sa.Integer(), nullable=False, server_default=sa.text("0")
        ),
        sa.Column("distance", sa.String(length=50), nullable=True),
        sa.Column("status", sa.String(length=20), nullable=True),
        sa.Column("coordinates", _point(), nullable=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id"),
    )
    op.create_index("ix_travelers_user_id", "travelers", ["user_id"])
    op.create_index("ix_travelers_status", "travelers", ["status"])
    op.create_index(
        "ix_travelers_coordinates",
        "travelers",
        ["coordinates"],
        postgresql_using="gist",
    )

    op.create_table(
        "memories",
        sa.Column("id", _uuid(), nullable=False),
        sa.Column("author_id", _uuid(), nullable=False),
        sa.Column("profile_owner_id", _uuid(), nullable=False),
        sa.Column("image_url", sa.String(length=500), nullable=False),
        sa.Column("image_alt", sa.String(length=500), nullable=False),
        sa.Column("location", sa.String(length=255), nullable=False),
        sa.Column("traveler_name", sa.String(length=255), nullable=False),
        sa.Column("traveler_role", sa.String(length=100), nullable=False),
        sa.Column("story", sa.Text(), nullable=False),
        sa.Column("timestamp", sa.String(length=100), nullable=False),
        sa.Column(
            "paths_crossed", sa.Integer(), nullable=False, server_default=sa.text("0")
        ),
        sa.Column("coordinates", _point(), nullable=True),
        sa.Column(
            "is_active_proximity",
            sa.Boolean(),
            nullable=False,
            server_default=sa.false(),
        ),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.ForeignKeyConstraint(["author_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["profile_owner_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_memories_author_id", "memories", ["author_id"])
    op.create_index("ix_memories_profile_owner_id", "memories", ["profile_owner_id"])
    op.create_index(
        "ix_memories_coordinates", "memories", ["coordinates"], postgresql_using="gist"
    )

    op.create_table(
        "promises",
        sa.Column("id", _uuid(), nullable=False),
        sa.Column("author_id", _uuid(), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        # native_enum=False: a length-bounded VARCHAR rather than a PostgreSQL
        # ENUM type, so adding a category later is a data change instead of a
        # migration on a shared type. The stored values are the contract's
        # lowercase strings (see Promise.category's values_callable).
        sa.Column(
            "category",
            sa.Enum("tip", "warning", "note", name="pincategory", native_enum=False),
            nullable=False,
        ),
        sa.Column("latitude", sa.Float(), nullable=False),
        sa.Column("longitude", sa.Float(), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("location", sa.String(length=255), nullable=False),
        sa.Column("author", sa.String(length=255), nullable=False),
        sa.Column("author_id_external", sa.String(length=255), nullable=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.Column("coordinates", _point(), nullable=False),
        sa.ForeignKeyConstraint(["author_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_promises_author_id", "promises", ["author_id"])
    op.create_index("ix_promises_category", "promises", ["category"])
    op.create_index(
        "ix_promises_coordinates", "promises", ["coordinates"], postgresql_using="gist"
    )

    op.create_table(
        "experiences",
        sa.Column("id", _uuid(), nullable=False),
        sa.Column("author_id", _uuid(), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("location", sa.String(length=255), nullable=False),
        sa.Column("coordinates_str", sa.String(length=100), nullable=False),
        sa.Column("excerpt", sa.Text(), nullable=False),
        sa.Column(
            "content",
            sa.ARRAY(sa.Text()),
            nullable=False,
            server_default=sa.text("'{}'::text[]"),
        ),
        sa.Column("read_time", sa.String(length=50), nullable=False),
        sa.Column("image_url", sa.String(length=500), nullable=False),
        sa.Column(
            "tags",
            sa.ARRAY(sa.String(length=100)),
            nullable=False,
            server_default=sa.text("'{}'::varchar[]"),
        ),
        sa.Column("upvotes", sa.Integer(), nullable=False, server_default=sa.text("0")),
        sa.Column(
            "bookmarked", sa.Boolean(), nullable=False, server_default=sa.false()
        ),
        sa.Column("coordinates", _point(), nullable=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.ForeignKeyConstraint(["author_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_experiences_author_id", "experiences", ["author_id"])
    op.create_index("ix_experiences_created_at", "experiences", ["created_at"])
    op.create_index(
        "ix_experiences_coordinates",
        "experiences",
        ["coordinates"],
        postgresql_using="gist",
    )

    op.create_table(
        "conversations",
        sa.Column("id", _uuid(), nullable=False),
        sa.Column("chat_id", sa.String(length=255), nullable=False),
        sa.Column(
            "type",
            sa.Enum("general", "direct", name="chattype", native_enum=False),
            nullable=False,
        ),
        sa.Column("name", sa.String(length=255), nullable=True),
        sa.Column("avatar_url", sa.String(length=500), nullable=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    # unique=True together with index=True on the model yields a unique index,
    # not a separate unique constraint.
    op.create_index(
        "ix_conversations_chat_id", "conversations", ["chat_id"], unique=True
    )
    op.create_index("ix_conversations_type", "conversations", ["type"])

    op.create_table(
        "messages",
        sa.Column("id", _uuid(), nullable=False),
        # Plain string rather than an FK to conversations.chat_id: the contract
        # lets a client post to a well-known room id (e.g. "cafe-spiti") whose
        # conversation row may not exist yet.
        sa.Column("chat_id", sa.String(length=255), nullable=False),
        sa.Column("sender_id", _uuid(), nullable=False),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column(
            "timestamp", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.Column("is_mine", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.ForeignKeyConstraint(["sender_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_messages_chat_id", "messages", ["chat_id"])
    op.create_index("ix_messages_timestamp", "messages", ["timestamp"])
    op.create_index("ix_messages_sender_id", "messages", ["sender_id"])
    op.create_index(
        "ix_messages_chat_id_timestamp", "messages", ["chat_id", "timestamp"]
    )

    op.create_table(
        "conversation_participants",
        sa.Column("conversation_id", _uuid(), nullable=False),
        sa.Column("user_id", _uuid(), nullable=False),
        sa.ForeignKeyConstraint(
            ["conversation_id"], ["conversations.id"], ondelete="CASCADE"
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("conversation_id", "user_id"),
    )

    op.create_table(
        "guestbook_entries",
        sa.Column("id", _uuid(), nullable=False),
        sa.Column("profile_owner_id", _uuid(), nullable=False),
        sa.Column("author_id", _uuid(), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("avatar", sa.String(length=10), nullable=False),
        sa.Column("location", sa.String(length=255), nullable=False),
        sa.Column("date", sa.String(length=100), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.ForeignKeyConstraint(["author_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["profile_owner_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_guestbook_entries_profile_owner_id",
        "guestbook_entries",
        ["profile_owner_id"],
    )
    op.create_index(
        "ix_guestbook_entries_author_id", "guestbook_entries", ["author_id"]
    )

    op.create_table(
        "cafe_rooms",
        sa.Column("id", _uuid(), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("location", sa.String(length=255), nullable=False),
        sa.Column(
            "travelers_nearby",
            sa.Integer(),
            nullable=False,
            server_default=sa.text("0"),
        ),
        sa.Column(
            "radius_km", sa.Float(), nullable=False, server_default=sa.text("10.0")
        ),
        sa.Column("center_coordinates", _point(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), nullable=False, server_default=NOW
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_cafe_rooms_center_coordinates",
        "cafe_rooms",
        ["center_coordinates"],
        postgresql_using="gist",
    )


def downgrade() -> None:
    """Drop only the objects this revision created.

    The postgis extension is deliberately left installed: it may predate this
    schema (it does on Supabase) and other objects can depend on it.
    """
    op.drop_table("cafe_rooms")
    op.drop_table("guestbook_entries")
    op.drop_table("conversation_participants")
    op.drop_table("messages")
    op.drop_table("conversations")
    op.drop_table("experiences")
    op.drop_table("promises")
    op.drop_table("memories")
    op.drop_table("travelers")
    op.drop_table("users")
