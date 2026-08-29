"""Authenticated caller profile from Supabase Auth."""

from pydantic import BaseModel, ConfigDict


class AuthMeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    account_type: str
    display_name: str


__all__ = ["AuthMeResponse"]
