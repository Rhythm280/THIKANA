from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field


class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8)
    full_name: str = Field(..., min_length=1, max_length=255)
    role: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: UUID
    exp: int


class UserResponse(BaseModel):
    id: UUID
    email: str
    full_name: str
    role: str
    location: Optional[str] = None
    avatar_url: Optional[str] = None
    journeys_count: int
    places_count: int
    paths_crossed_count: int
    created_at: datetime