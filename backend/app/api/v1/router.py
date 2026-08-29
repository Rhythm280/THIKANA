"""Aggregates every v1 endpoint module into a single router.

`app.main` mounts this once at `settings.API_V1_PREFIX` (`/api/v1`), so paths
are declared here without the version prefix and cannot drift out of sync with
the contract.
"""

from fastapi import APIRouter

from app.api.v1 import (
    auth,
    cafe,
    experiences,
    geocode,
    guestbook,
    health,
    memories,
    messages,
    promises,
    travelers,
    users,
)

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(travelers.router)
api_router.include_router(users.router)
api_router.include_router(cafe.router)
api_router.include_router(messages.router)
api_router.include_router(memories.router)
api_router.include_router(guestbook.router)
api_router.include_router(promises.router)
api_router.include_router(experiences.router)
api_router.include_router(geocode.router)

__all__ = ["api_router"]
