"""Model package.

Alembic imports ``Base`` from here. Domain SQLAlchemy models were removed from
the active runtime; historical tables remain in PostgreSQL and in migrations
0001–0004.
"""

from app.models.base import Base

__all__ = ["Base"]
