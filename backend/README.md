# THIKANA Backend

FastAPI backend for the MUSAFIR / THIKANA travel platform.

## Local development

1. Copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Start PostgreSQL/PostGIS: `docker compose up -d postgres`
3. Run migrations: `alembic upgrade head`
4. Start the API: `uvicorn app.main:app --reload`
