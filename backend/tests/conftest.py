"""Test bootstrap and shared fixtures for backend verification."""

from __future__ import annotations

import asyncio
import inspect
import subprocess
import sys
import uuid
from collections.abc import AsyncIterator
from pathlib import Path

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

DEV_USER_ID = "00000000-0000-4000-8000-000000000001"
DEV_PASSWORD_HASH = (
    "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxnvi2/YloLKKKd4OBOOqtZWOqJcq"
)


def pytest_pyfunc_call(pyfuncitem):  # type: ignore[no-untyped-def]
    """Fallback coroutine runner when pytest-asyncio is unavailable."""
    if not inspect.iscoroutinefunction(pyfuncitem.obj):
        return None
    if pyfuncitem.config.pluginmanager.hasplugin("asyncio"):
        return None

    kwargs = {
        name: pyfuncitem.funcargs[name] for name in pyfuncitem._fixtureinfo.argnames
    }
    asyncio.run(pyfuncitem.obj(**kwargs))
    return True


@pytest.fixture(scope="session", autouse=True)
def seed_dev_user() -> None:
    """Ensure the DEV_AUTH_USER_ID row exists (idempotent, sync SQL via docker)."""
    sql = f"""
    INSERT INTO users (
        id, email, hashed_password, full_name, role,
        journeys_count, places_count, paths_crossed_count,
        is_active, is_verified
    )
    SELECT
        '{DEV_USER_ID}', 'dev@thikana.local', '{DEV_PASSWORD_HASH}',
        'Dev Traveler', 'Traveler', 0, 0, 0, true, false
    WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = '{DEV_USER_ID}');
    """
    subprocess.run(
        [
            "docker",
            "exec",
            "thikana-postgres",
            "psql",
            "-U",
            "thikana",
            "-d",
            "thikana",
            "-v",
            "ON_ERROR_STOP=1",
            "-c",
            sql,
        ],
        check=True,
        capture_output=True,
        text=True,
    )


@pytest.fixture
async def client() -> AsyncIterator[AsyncClient]:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
