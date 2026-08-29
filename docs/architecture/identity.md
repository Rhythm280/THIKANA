# THIKANA Identity Architecture

**Status:** Accepted  
**Date:** 2026-08-29

## Decision

THIKANA uses **one canonical account UUID** across Supabase Auth, Next.js, FastAPI, and PostgreSQL application ownership.

```
auth.users.id  ==  profiles.id  ==  public.users.id  (for new accounts)
```

## Canonical identity

| Layer | Source of truth |
|-------|-----------------|
| Authentication | **Supabase Auth** (`auth.users`) — passwords, sessions, email verification |
| Application account | **`public.profiles`** — `id` equals `auth.users.id` |
| Canonical role | **`public.profiles.account_type`** — `wanderer` \| `cafe` |
| Domain ownership FKs | **`public.users.id`** — same UUID as `profiles.id` for new signups |

## Rules

1. **Supabase Auth** owns passwords and sessions. Passwords are never stored in `public.users`.
2. **FastAPI does not issue login JWTs.** It verifies Supabase access tokens only on canonical paths.
3. **Next.js does not authorize from UI-selected role.** Login compares UI role to `profiles.account_type`; the database wins.
4. **FastAPI** reads `Authorization: Bearer <Supabase access token>`, verifies signature/issuer/expiry, and uses JWT `sub` as the canonical user UUID.
5. **Request bodies must never supply `user_id` / `author_id` for ownership.** Routers pass the verified principal only.

## Account types

| `profiles.account_type` | Profile extension | Application domain |
|-------------------------|-------------------|--------------------|
| `wanderer` | `wanderer_profiles` | `travelers` (1:1 via `travelers.user_id`) |
| `cafe` | `cafe_profiles` | No automatic `travelers` row |

## Wanderer semantics

- **`profiles`** — account identity (id, role, display name)
- **`wanderer_profiles`** — registration/onboarding fields (`full_name`)
- **`travelers`** — explore/map domain representation (location, status, coordinates). Created automatically for new Wanderer signups with `travelers.user_id = profiles.id`.

## Café semantics

- **`cafe_profiles`** — business identity (`cafe_name`, `contact_person_name`)
- **`cafe_rooms`** — separate geofenced community/chat entity. **Not** created at signup.

## Legacy `public.users`

Before Supabase Auth, the backend used `public.users` + `public.travelers` with locally hashed passwords and independently generated UUIDs.

**Strategy (Option A):** Retain `public.users` as the **domain extension table** for content FKs (`promises.author_id`, etc.), but for all **new** Supabase signups:

- `public.users.id` is set to `auth.users.id` (not a new random UUID)
- `hashed_password` is `NULL` (obsolete for Supabase accounts)
- Legacy seed/demo rows without `profiles` remain **legacy/demo** and are not auto-mapped

A hard FK `users.id → profiles.id` is deferred until legacy orphans are migrated or retired.

## Production vs test authentication

| Path | Production | Development tests |
|------|------------|-------------------|
| Canonical (`CanonicalUser`) | Supabase JWT only | Supabase JWT **or** `DEV_AUTH_USER_ID` when no Bearer token |
| Legacy (`CurrentUser`) | Custom JWT or dev hack | Unchanged for unmigrated endpoints |

Migrated endpoints (`POST/DELETE /promises`, `GET /auth/me`) use **`CanonicalUser` only** — no custom application JWT.

## Content ownership

All new ownership writes must use the verified canonical UUID, which resolves to an existing `public.users` row created by the signup trigger.
