"""Backfill application users for Supabase profiles created before 0003.

Links existing auth.users / profiles rows to public.users (same UUID) and
creates travelers rows for wanderer accounts that lack one.

Does not remap legacy public.users rows that have no profiles row.

Revision ID: 0004_profile_user_backfill
Revises: 0003_identity_bridge
Create Date: 2026-08-29
"""

from typing import Sequence, Union

from alembic import op

revision: str = "0004_profile_user_backfill"
down_revision: Union[str, None] = "0003_identity_bridge"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        """
        INSERT INTO public.users (
            id,
            email,
            hashed_password,
            full_name,
            role,
            journeys_count,
            places_count,
            paths_crossed_count,
            is_active,
            is_verified
        )
        SELECT
            p.id,
            au.email,
            NULL,
            p.display_name,
            CASE
                WHEN p.account_type = 'wanderer' THEN 'Wanderer'
                ELSE 'Cafe'
            END,
            0,
            0,
            0,
            true,
            (au.email_confirmed_at IS NOT NULL)
        FROM public.profiles p
        JOIN auth.users au ON au.id = p.id
        LEFT JOIN public.users u ON u.id = p.id
        WHERE u.id IS NULL;
        """
    )

    op.execute(
        """
        INSERT INTO public.travelers (
            id,
            user_id,
            name,
            role,
            journeys,
            places,
            paths_crossed
        )
        SELECT
            gen_random_uuid(),
            p.id,
            COALESCE(wp.full_name, p.display_name),
            'Wanderer',
            0,
            0,
            0
        FROM public.profiles p
        JOIN public.wanderer_profiles wp ON wp.user_id = p.id
        LEFT JOIN public.travelers t ON t.user_id = p.id
        WHERE p.account_type = 'wanderer'
          AND t.user_id IS NULL;
        """
    )


def downgrade() -> None:
    # Data backfill is not reversed automatically.
    pass
