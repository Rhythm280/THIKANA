# THIKANA Identity Architecture

**Status:** Accepted  
**Date:** 2026-08-30 (auth-only backend phase)

## Decision

THIKANA uses **one canonical account UUID** across Supabase Auth and PostgreSQL profiles.

```
auth.users.id  ==  profiles.id
```

Application domain tables (`public.users`, `travelers`, `promises`, etc.) are **not** created automatically at signup. They remain dormant legacy data or will be introduced deliberately when each feature is rebuilt.

## Canonical identity

| Layer | Source of truth |
|-------|-----------------|
| Authentication | **Supabase Auth** (`auth.users`) — passwords, sessions, email verification |
| Application account | **`public.profiles`** — `id` equals `auth.users.id` |
| Canonical role | **`public.profiles.account_type`** — `wanderer` \| `cafe` |

## Rules

1. **Supabase Auth** owns passwords and sessions.
2. **FastAPI does not register users, authenticate passwords, or issue login JWTs.**
3. **FastAPI** verifies `Authorization: Bearer <Supabase access token>` and uses JWT `sub` as the canonical user UUID.
4. **Next.js** reads `profiles` directly via Supabase for UI auth state, navbar, and dashboards.
5. **Request bodies must never supply `user_id` for ownership.** Routers pass the verified principal only.

## Account types

| `profiles.account_type` | Profile extension |
|-------------------------|-------------------|
| `wanderer` | `wanderer_profiles` |
| `cafe` | `cafe_profiles` |

## Signup bootstrap (migration 0005+)

New Supabase signups create **only**:

```
auth.users
    → profiles
    → wanderer_profiles  OR  cafe_profiles
```

No automatic creation of `public.users`, `travelers`, or other domain tables.

## Active FastAPI surface

| Endpoint | Purpose |
|----------|---------|
| `GET /api/v1/health` | Liveness |
| `GET /api/v1/ready` | Database + PostGIS readiness |
| `GET /api/v1/auth/me` | Canonical profile from `profiles` |

## Deferred (rebuild one-by-one)

- Wanderer profile API (`/users/me`)
- Promise Board API
- Experiences API
- Explore / travelers API
- Memories API
- Guestbook API
- Messaging / conversations API
- Cafe rooms API
- Realtime (WebSocket / Redis)
- File upload / storage

## Legacy database tables

The following tables may still exist in PostgreSQL from earlier phases. **They are not dropped** during the auth-only reset:

`users`, `travelers`, `promises`, `experiences`, `memories`, `guestbook_entries`, `messages`, `conversations`, `conversation_participants`, `cafe_rooms`

Migrations `0001`–`0004` remain historical records. `0005_auth_only_profile_bootstrap` updates the signup trigger only.

## Recovering the pre-simplification backend

The full Phase-4 backend is preserved on Git branch:

`archive/backend-v1-pre-simplification`
