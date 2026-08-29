"""Supabase Auth boundary endpoints.

Password authentication is owned by Supabase Auth in the Next.js frontend.
This module only verifies Supabase access tokens for API callers.
"""

from fastapi import APIRouter
from sqlalchemy import text

from app.api.deps import CurrentSupabaseUser, DbSession
from app.core.exceptions import NotFoundError
from app.schemas.auth_profile import AuthMeResponse

router = APIRouter(prefix="/auth", tags=["auth"])


@router.get("/me", response_model=AuthMeResponse)
async def get_current_auth_profile(
    user_id: CurrentSupabaseUser,
    session: DbSession,
) -> AuthMeResponse:
    result = await session.execute(
        text(
            """
            SELECT id::text, account_type, display_name
            FROM public.profiles
            WHERE id = :user_id
            """
        ),
        {"user_id": str(user_id)},
    )
    row = result.mappings().first()
    if row is None:
        raise NotFoundError("Profile not found for the authenticated user.")

    return AuthMeResponse(
        id=row["id"],
        account_type=row["account_type"],
        display_name=row["display_name"],
    )


__all__ = ["router"]
