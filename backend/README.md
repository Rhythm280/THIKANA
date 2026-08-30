# THIKANA Backend

FastAPI **auth-only** foundation for the MUSAFIR / THIKANA travel platform.

## Active API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/health` | Liveness |
| GET | `/api/v1/ready` | Database + PostGIS readiness |
| GET | `/api/v1/auth/me` | Canonical profile (`profiles`) |

Authentication is **Supabase-only**. FastAPI verifies bearer tokens; it does not register users or issue login JWTs.

## Local development

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `SUPABASE_URL`.
2. Start PostgreSQL/PostGIS: `docker compose up -d postgres`
3. Run migrations: `alembic upgrade head`
4. Start the API: `uvicorn app.main:app --reload`

## Archive

The full pre-simplification backend (promises, experiences, explore, etc.) is preserved on:

`archive/backend-v1-pre-simplification`

Product features will be reintroduced one-by-one on `main`.
