"""Declarative base for all ORM models.

`Base` is defined here rather than in `app.core.database` so that model modules
can be imported by Alembic, by tests and by tooling without constructing a
database engine as an import side effect. `app.core.database` re-exports it for
backwards compatibility.
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Shared declarative base. All models inherit from this."""


__all__ = ["Base"]
