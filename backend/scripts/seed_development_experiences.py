#!/usr/bin/env python3
"""Opt-in development seed for demo experiences (chronicles).

Inserts the minimum MUSAFIR demo author + two chronicle records that mirror
the frontend mock data. Safe to run multiple times (idempotent).

Usage (from backend/):
    .venv/bin/python scripts/seed_development_experiences.py

Requires DATABASE_URL in backend/.env. Never runs on application startup.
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

# Deterministic development identifiers — not production data.
DEMO_USER_ID = UUID("00000000-0000-4000-8000-000000000010")
DEMO_TRAVELER_ID = UUID("00000000-0000-4000-8000-000000000011")
EXP_SALT_FLATS_ID = UUID("00000000-0000-4000-8000-000000000101")
EXP_PINE_FOG_ID = UUID("00000000-0000-4000-8000-000000000102")

DEMO_PASSWORD_HASH = (
    "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxnvi2/YloLKKKd4OBOOqtZWOqJcq"
)

EXPERIENCES = [
    {
        "id": EXP_SALT_FLATS_ID,
        "title": "First light over the salt flats",
        "location": "Sambhar Lake, Rajasthan",
        "coordinates_str": "26.92°N 75.21°E",
        "longitude": 75.21,
        "latitude": 26.92,
        "excerpt": (
            "The dawn painted the shore in copper and rose. Every ember of the "
            "horizon seemed to be whispering a story."
        ),
        "content": [
            "We woke before the sun and followed the rim of the lake as the mist lifted like a veil. A caravan of camels moved in slow procession toward the salt pans, their shadows stretching across the white plain.",
            "The air was dry, but the silence felt generous. At the edge of the water, old fishermen were already folding their nets with a patience that made the whole hour feel ceremonial.",
            "By the time the sun touched the horizon, the world had changed hue. We sat with chai and watched a line of birds stitch the sky together. It felt like the landscape had decided to tell us a story in pieces.",
        ],
        "read_time": "6 min read",
        "image_url": (
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee"
            "?auto=format&fit=crop&w=1200&q=80"
        ),
        "tags": ["Dawn", "Stillness", "Salt Flats"],
        "upvotes": 84,
        "bookmarked": True,
    },
    {
        "id": EXP_PINE_FOG_ID,
        "title": "A porch in the pine fog",
        "location": "Spiti Valley, Himachal",
        "coordinates_str": "32.25°N 78.03°E",
        "longitude": 78.03,
        "latitude": 32.25,
        "excerpt": (
            "At the edge of the village, a narrow porch held the afternoon like a "
            "lantern. Everything softened beyond it."
        ),
        "content": [
            "The road to the village bent around a cliff and then disappeared into the blue haze. A thread of prayer flags lifted over the terrace, then settled again as if the wind had paused to listen.",
            "Inside the homestay, the host served barley tea and a bowl of warm noodles. The hallway smelled of pine smoke and wool. That evening, the town lit up only in fragments, like a constellation dropped into the dark.",
            "By nightfall, the stars felt close enough to touch. We stayed awake longer than we meant to, listening to the hush of snowmelt and the distant ring of bells.",
        ],
        "read_time": "5 min read",
        "image_url": (
            "https://images.unsplash.com/photo-1501785888041-af3ef285b470"
            "?auto=format&fit=crop&w=1200&q=80"
        ),
        "tags": ["High Altitude", "Homestay", "Stars"],
        "upvotes": 62,
        "bookmarked": False,
    },
]


async def seed() -> None:
    engine = get_engine()
    async with engine.begin() as conn:
        await conn.execute(
            text(
                """
                INSERT INTO users (
                    id, email, hashed_password, full_name, role, location,
                    avatar_url, journeys_count, places_count, paths_crossed_count,
                    is_active, is_verified
                )
                VALUES (
                    :id, :email, :hashed_password, :full_name, :role, :location,
                    :avatar_url, :journeys_count, :places_count, :paths_crossed_count,
                    true, false
                )
                ON CONFLICT (id) DO NOTHING
                """
            ),
            {
                "id": DEMO_USER_ID,
                "email": "asha.demo@thikana.local",
                "hashed_password": DEMO_PASSWORD_HASH,
                "full_name": "Asha Vale",
                "role": "Night Market Archivist",
                "location": "Spiti Valley",
                "avatar_url": (
                    "https://images.unsplash.com/photo-1494790108377-be9c29b29330"
                    "?auto=format&fit=crop&w=200&q=80"
                ),
                "journeys_count": 14,
                "places_count": 27,
                "paths_crossed_count": 118,
            },
        )

        await conn.execute(
            text(
                """
                INSERT INTO travelers (
                    id, user_id, name, role, location, avatar_url,
                    journeys, places, paths_crossed
                )
                VALUES (
                    :id, :user_id, :name, :role, :location, :avatar_url,
                    :journeys, :places, :paths_crossed
                )
                ON CONFLICT (user_id) DO NOTHING
                """
            ),
            {
                "id": DEMO_TRAVELER_ID,
                "user_id": DEMO_USER_ID,
                "name": "Asha Vale",
                "role": "Night Market Archivist",
                "location": "Spiti Valley",
                "avatar_url": (
                    "https://images.unsplash.com/photo-1494790108377-be9c29b29330"
                    "?auto=format&fit=crop&w=200&q=80"
                ),
                "journeys": 14,
                "places": 27,
                "paths_crossed": 118,
            },
        )

        for index, exp in enumerate(EXPERIENCES):
            await conn.execute(
                text(
                    """
                    INSERT INTO experiences (
                        id, author_id, title, location, coordinates_str, excerpt,
                        content, read_time, image_url, tags, upvotes, bookmarked,
                        coordinates, created_at, updated_at
                    )
                    VALUES (
                        :id, :author_id, :title, :location, :coordinates_str, :excerpt,
                        :content, :read_time, :image_url, :tags, :upvotes, :bookmarked,
                        ST_SetSRID(ST_MakePoint(:longitude, :latitude), 4326)::geography,
                        NOW() - (:age_days || ' days')::interval,
                        NOW() - (:age_days || ' days')::interval
                    )
                    ON CONFLICT (id) DO NOTHING
                    """
                ),
                {
                    "id": exp["id"],
                    "author_id": DEMO_USER_ID,
                    "title": exp["title"],
                    "location": exp["location"],
                    "coordinates_str": exp["coordinates_str"],
                    "excerpt": exp["excerpt"],
                    "content": exp["content"],
                    "read_time": exp["read_time"],
                    "image_url": exp["image_url"],
                    "tags": exp["tags"],
                    "upvotes": exp["upvotes"],
                    "bookmarked": exp["bookmarked"],
                    "longitude": exp["longitude"],
                    "latitude": exp["latitude"],
                    "age_days": str(len(EXPERIENCES) - index),
                },
            )

    await engine.dispose()
    print("Development experiences seed complete (idempotent).")


if __name__ == "__main__":
    asyncio.run(seed())
