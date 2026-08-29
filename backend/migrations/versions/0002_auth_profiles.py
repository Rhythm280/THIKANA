"""Supabase Auth profile tables.

Adds the canonical THIKANA identity layer for Supabase Auth users:
`profiles`, `wanderer_profiles`, and `cafe_profiles`, plus a trigger that
bootstraps rows when `auth.users` is inserted.

Create-only: guarded with IF NOT EXISTS / existence checks. Does not drop or
modify the legacy application `users` table from 0001.

Revision ID: 0002_auth_profiles
Revises: 0001_initial_schema
Create Date: 2026-08-29
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0002_auth_profiles"
down_revision: Union[str, None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


HANDLE_NEW_USER_FUNCTION = """
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_account_type text;
    v_display_name text;
    v_full_name text;
    v_cafe_name text;
    v_contact_person_name text;
BEGIN
    v_account_type := NEW.raw_user_meta_data ->> 'account_type';

    IF v_account_type IS NULL OR v_account_type NOT IN ('wanderer', 'cafe') THEN
        RAISE EXCEPTION 'Invalid or missing account_type in user metadata';
    END IF;

    IF v_account_type = 'wanderer' THEN
        v_full_name := NEW.raw_user_meta_data ->> 'full_name';
        IF v_full_name IS NULL OR btrim(v_full_name) = '' THEN
            RAISE EXCEPTION 'Missing full_name for wanderer registration';
        END IF;
        v_display_name := btrim(v_full_name);
    ELSE
        v_cafe_name := NEW.raw_user_meta_data ->> 'cafe_name';
        v_contact_person_name := NEW.raw_user_meta_data ->> 'contact_person_name';
        IF v_cafe_name IS NULL OR btrim(v_cafe_name) = '' THEN
            RAISE EXCEPTION 'Missing cafe_name for cafe registration';
        END IF;
        IF v_contact_person_name IS NULL OR btrim(v_contact_person_name) = '' THEN
            RAISE EXCEPTION 'Missing contact_person_name for cafe registration';
        END IF;
        v_display_name := btrim(v_cafe_name);
    END IF;

    INSERT INTO public.profiles (id, account_type, display_name)
    VALUES (NEW.id, v_account_type, v_display_name);

    IF v_account_type = 'wanderer' THEN
        INSERT INTO public.wanderer_profiles (user_id, full_name)
        VALUES (NEW.id, btrim(v_full_name));
    ELSE
        INSERT INTO public.cafe_profiles (user_id, cafe_name, contact_person_name)
        VALUES (NEW.id, btrim(v_cafe_name), btrim(v_contact_person_name));
    END IF;

    RETURN NEW;
END;
$$;
"""


def _table_exists(name: str) -> bool:
    bind = op.get_bind()
    return bool(
        bind.execute(
            sa.text(
                "SELECT 1 FROM information_schema.tables "
                "WHERE table_schema = 'public' AND table_name = :name"
            ),
            {"name": name},
        ).scalar()
    )


def _function_exists(name: str) -> bool:
    bind = op.get_bind()
    return bool(
        bind.execute(
            sa.text(
                "SELECT 1 FROM pg_proc p "
                "JOIN pg_namespace n ON n.oid = p.pronamespace "
                "WHERE n.nspname = 'public' AND p.proname = :name"
            ),
            {"name": name},
        ).scalar()
    )


def _trigger_exists(name: str) -> bool:
    bind = op.get_bind()
    return bool(
        bind.execute(
            sa.text("SELECT 1 FROM pg_trigger WHERE tgname = :name"),
            {"name": name},
        ).scalar()
    )


def upgrade() -> None:
    if not _table_exists("profiles"):
        op.create_table(
            "profiles",
            sa.Column("id", sa.UUID(), nullable=False),
            sa.Column("account_type", sa.Text(), nullable=False),
            sa.Column("display_name", sa.Text(), nullable=False),
            sa.Column(
                "created_at",
                sa.DateTime(timezone=True),
                nullable=False,
                server_default=sa.text("now()"),
            ),
            sa.Column(
                "updated_at",
                sa.DateTime(timezone=True),
                nullable=False,
                server_default=sa.text("now()"),
            ),
            sa.CheckConstraint(
                "account_type IN ('wanderer', 'cafe')",
                name="profiles_account_type_check",
            ),
            sa.ForeignKeyConstraint(["id"], ["auth.users.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )

    if not _table_exists("wanderer_profiles"):
        op.create_table(
            "wanderer_profiles",
            sa.Column("user_id", sa.UUID(), nullable=False),
            sa.Column("full_name", sa.Text(), nullable=False),
            sa.ForeignKeyConstraint(["user_id"], ["profiles.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("user_id"),
        )

    if not _table_exists("cafe_profiles"):
        op.create_table(
            "cafe_profiles",
            sa.Column("user_id", sa.UUID(), nullable=False),
            sa.Column("cafe_name", sa.Text(), nullable=False),
            sa.Column("contact_person_name", sa.Text(), nullable=False),
            sa.ForeignKeyConstraint(["user_id"], ["profiles.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("user_id"),
        )

    op.execute("ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE public.wanderer_profiles ENABLE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE public.cafe_profiles ENABLE ROW LEVEL SECURITY")

    op.execute(
        """
        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1 FROM pg_policies
                WHERE schemaname = 'public'
                  AND tablename = 'profiles'
                  AND policyname = 'profiles_select_own'
            ) THEN
                CREATE POLICY profiles_select_own
                    ON public.profiles
                    FOR SELECT
                    TO authenticated
                    USING (auth.uid() = id);
            END IF;
        END $$;
        """
    )

    op.execute(
        """
        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1 FROM pg_policies
                WHERE schemaname = 'public'
                  AND tablename = 'wanderer_profiles'
                  AND policyname = 'wanderer_profiles_select_own'
            ) THEN
                CREATE POLICY wanderer_profiles_select_own
                    ON public.wanderer_profiles
                    FOR SELECT
                    TO authenticated
                    USING (auth.uid() = user_id);
            END IF;
        END $$;
        """
    )

    op.execute(
        """
        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1 FROM pg_policies
                WHERE schemaname = 'public'
                  AND tablename = 'cafe_profiles'
                  AND policyname = 'cafe_profiles_select_own'
            ) THEN
                CREATE POLICY cafe_profiles_select_own
                    ON public.cafe_profiles
                    FOR SELECT
                    TO authenticated
                    USING (auth.uid() = user_id);
            END IF;
        END $$;
        """
    )

    op.execute(HANDLE_NEW_USER_FUNCTION)

    if not _trigger_exists("on_auth_user_created"):
        op.execute(
            """
            CREATE TRIGGER on_auth_user_created
                AFTER INSERT ON auth.users
                FOR EACH ROW
                EXECUTE FUNCTION public.handle_new_user();
            """
        )


def downgrade() -> None:
    if _trigger_exists("on_auth_user_created"):
        op.execute("DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users")

    if _function_exists("handle_new_user"):
        op.execute("DROP FUNCTION IF EXISTS public.handle_new_user()")

    for table in ("cafe_profiles", "wanderer_profiles", "profiles"):
        if _table_exists(table):
            op.drop_table(table)
