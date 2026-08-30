"""Auth-only signup bootstrap.

Replaces handle_new_user() so new Supabase signups create only:

- public.profiles
- public.wanderer_profiles OR public.cafe_profiles

Domain tables (public.users, travelers, promises, etc.) are no longer
auto-created at signup. Existing rows are untouched.

Revision ID: 0005_auth_only_profile_bootstrap
Revises: 0004_profile_user_backfill
Create Date: 2026-08-30
"""

from typing import Sequence, Union

from alembic import op

revision: str = "0005_auth_only_profile_bootstrap"
down_revision: Union[str, None] = "0004_profile_user_backfill"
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


def upgrade() -> None:
    op.execute(HANDLE_NEW_USER_FUNCTION)


def downgrade() -> None:
    # Restore the 0003 identity-bridge trigger (creates public.users + travelers).
    op.execute(
        """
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
            v_user_role text;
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
                v_user_role := 'Wanderer';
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
                v_user_role := 'Cafe';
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
            INSERT INTO public.users (
                id, email, hashed_password, full_name, role,
                journeys_count, places_count, paths_crossed_count,
                is_active, is_verified
            )
            VALUES (
                NEW.id, NEW.email, NULL, v_display_name, v_user_role,
                0, 0, 0, true, (NEW.email_confirmed_at IS NOT NULL)
            )
            ON CONFLICT (id) DO NOTHING;
            IF v_account_type = 'wanderer' THEN
                INSERT INTO public.travelers (
                    id, user_id, name, role, journeys, places, paths_crossed
                )
                VALUES (
                    gen_random_uuid(), NEW.id, btrim(v_full_name), 'Wanderer', 0, 0, 0
                )
                ON CONFLICT (user_id) DO NOTHING;
            END IF;
            RETURN NEW;
        END;
        $$;
        """
    )
