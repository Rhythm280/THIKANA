"""Password hashing and JWT helpers.

`JWT_SECRET_KEY` has no default: token creation and verification raise
`ConfigurationError` when it is unset rather than silently signing with a
well-known development key. Nothing here logs secrets, tokens or hashes.
"""

from datetime import datetime, timedelta, timezone
from typing import Optional
from uuid import UUID

from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel

from app.core.config import settings
from app.core.exceptions import ConfigurationError

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class TokenData(BaseModel):
    user_id: UUID
    exp: int


def _require_secret() -> str:
    secret = settings.JWT_SECRET_KEY.strip()
    if not secret:
        raise ConfigurationError(
            "JWT_SECRET_KEY is not set. Supply it in the environment before "
            "issuing or verifying tokens."
        )
    return secret


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            minutes=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES
        )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, _require_secret(), algorithm=settings.JWT_ALGORITHM)


def decode_token(token: str) -> Optional[TokenData]:
    """Return the token payload, or None when the token is invalid/expired."""
    try:
        payload = jwt.decode(
            token, _require_secret(), algorithms=[settings.JWT_ALGORITHM]
        )
    except JWTError:
        return None

    subject = payload.get("sub")
    expires_at = payload.get("exp")
    if subject is None or expires_at is None:
        return None
    try:
        user_id = UUID(str(subject))
    except (ValueError, AttributeError):
        return None
    return TokenData(user_id=user_id, exp=int(expires_at))


def create_token_for_user(user_id: UUID) -> str:
    return create_access_token({"sub": str(user_id)})


__all__ = [
    "TokenData",
    "verify_password",
    "get_password_hash",
    "create_access_token",
    "decode_token",
    "create_token_for_user",
]
