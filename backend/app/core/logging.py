"""Logging configuration.

Formatting only — no request bodies, headers, tokens or connection strings are
emitted here. Modules log `settings.database_target`, which is credential-free,
rather than the DSN.
"""

import logging
import sys

from app.core.config import settings

_LOG_FORMAT = "%(asctime)s %(levelname)-8s %(name)s: %(message)s"


def configure_logging() -> None:
    level = logging.DEBUG if settings.DEBUG else logging.INFO
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(logging.Formatter(_LOG_FORMAT))

    root = logging.getLogger()
    root.handlers = [handler]
    root.setLevel(level)

    # SQLAlchemy's engine logger echoes bound parameters at INFO; keep it at
    # WARNING unless DATABASE_ECHO is explicitly requested.
    logging.getLogger("sqlalchemy.engine").setLevel(
        logging.INFO if settings.DATABASE_ECHO else logging.WARNING
    )


__all__ = ["configure_logging"]
