# THIKANA Backend Architecture (Auth-Only Phase)

**Status:** Active  
**Date:** 2026-08-30

## Current scope

The Python backend is intentionally reduced to an **authentication foundation**. Product features are rebuilt one at a time after this checkpoint.

### Implemented

- FastAPI application bootstrap (CORS, lifespan, error envelope)
- PostgreSQL connectivity (async SQLAlchemy + asyncpg)
- Supabase JWT verification (`python-jose` + JWKS / optional HS256 secret)
- Canonical authenticated user dependency (`CanonicalUser`)
- `GET /api/v1/auth/me` — reads `profiles` for `id`, `account_type`, `display_name`
- `GET /api/v1/health` — liveness
- `GET /api/v1/ready` — database + PostGIS readiness
- Alembic migrations through `0005_auth_only_profile_bootstrap`

### Explicitly not implemented (deferred)

- Custom password authentication
- Custom application JWT issuance
- Promise, Experiences, Geocode, Explore, Profile, Memory, Guestbook, Messaging, Cafe-room HTTP APIs
- SQLAlchemy domain models in active runtime (tables remain in DB from history)
- File upload, Redis pub/sub, WebSocket

## Layout

```
backend/app/
  main.py
  api/
    deps.py          # DbSession + CanonicalUser
    v1/
      auth.py
      health.py
      router.py
  core/
    config.py
    database.py
    supabase_jwt.py
    exceptions.py
    error_handlers.py
    logging.py
  models/
    base.py          # SQLAlchemy Base for Alembic
  schemas/
    auth_profile.py
    common.py
```

## Frontend integration

| Concern | Source |
|---------|--------|
| Login / register / session | Supabase Auth (Next.js) |
| Navbar role, dashboard guards | Supabase `profiles` |
| `/auth/me` | FastAPI when a server-side bearer token check is needed |
| All product UI pages | Mock repositories (Promise, Explore, etc.) |

Set `NEXT_PUBLIC_DATA_SOURCE=mock` (default). API repository factories for deferred features always return mocks until those backends are rebuilt.

## Archive

Pre-simplification backend: `archive/backend-v1-pre-simplification`
