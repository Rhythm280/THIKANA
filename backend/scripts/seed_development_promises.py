#!/usr/bin/env python3
"""Opt-in development seed for demo promise board pins.

Inserts the three MUSAFIR mock promise pins. Idempotent — safe to rerun.

Usage (from backend/):
    .venv/bin/python scripts/seed_development_promises.py
"""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path
from uuid import UUID

from sqlalchemy import text

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.core.database import get_engine  # noqa: E402

DEMO_USER_ID = UUID("00000000-0000-4000-8000-000000000020")
DEMO_PASSWORD_HASH = (
    "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxnvi2/YloLKKKd4OBOOqtZWOqJcq"
)

PROMISES = [
    {
        "id": UUID("00000000-0000-4000-8000-000000000201"),
        "title": "Silence at Sambhar",
        "category": "tip",
        "latitude": 26.9038,
        "longitude": 75.1876,
        "description": (
            "The silence at Sambhar Lake is deafening. An absolute haven for "
            "astrophotography. Keep wandering."
        ),
        "location": "Sambhar Lake, Rajasthan",
        "author": "Asha V.",
        "age_days": 2,
    },
    {
        "id": UUID("00000000-0000-4000-8000-000000000202"),
        "title": "Heart left in Kuldhara",
        "category": "warning",
        "latitude": 26.8744,
        "longitude": 70.7894,
        "description": (
            "Left a piece of my heart in the ruins. Watch your step near the "
            "western walls at dusk."
        ),
        "location": "Kuldhara Ruins, Jaisalmer",
        "author": "Dev K.",
        "age_days": 5,
    },
    {
        "id": UUID("00000000-0000-4000-8000-000000000203"),
        "title": "Northern pass detour",
        "category": "note",
        "latitude": 32.2461,
        "longitude": 78.0349,
        "description": (
            "The roads are washed out, but the detour through the northern pass "
            "is worth every second."
        ),
        "location": "Spiti Valley, Himachal",
        "author": "Mira S.",
        "age_days": 7,
    },
]


async def seed() -> None:
    engine = get_engine()
    async with engine.begin() as conn:
        await conn.execute(
            text(
                """
                INSERT INTO users (
                    id, email, hashed_password, full_name, role,
                    journeys_count, places_count, paths_crossed_count,
                    is_active, is_verified
                )
                VALUES (
                    :id, :email, :hashed_password, :full_name, :role,
                    0, 0, 0, true, false
                )
                ON CONFLICT (id) DO NOTHING
                """
            ),
            {
                "id": DEMO_USER_ID,
                "email": "promise.demo@thikana.local",
                "hashed_password": DEMO_PASSWORD_HASH,
                "full_name": "Promise Demo Author",
                "role": "Traveler",
            },
        )

        for pin in PROMISES:
            await conn.execute(
                text(
                    """
                    INSERT INTO promises (
                        id, author_id, title, category, latitude, longitude,
                        description, location, author, coordinates,
                        created_at, updated_at
                    )
                    VALUES (
                        :id, :author_id, :title, :category, :latitude, :longitude,
                        :description, :location, :author,
                        ST_SetSRID(ST_MakePoint(:longitude, :latitude), 4326)::geography,
                        NOW() - (:age_days || ' days')::interval,
                        NOW() - (:age_days || ' days')::interval
                    )
                    ON CONFLICT (id) DO NOTHING
                    """
                ),
                {
                    "id": pin["id"],
                    "author_id": DEMO_USER_ID,
                    "title": pin["title"],
                    "category": pin["category"],
                    "latitude": pin["latitude"],
                    "longitude": pin["longitude"],
                    "description": pin["description"],
                    "location": pin["location"],
                    "author": pin["author"],
                    "age_days": str(pin["age_days"]),
                },
            )

    await engine.dispose()
    print("Development promise seed complete (idempotent).")


if __name__ == "__main__":
    asyncio.run(seed())
