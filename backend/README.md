# THIKANA Backend

FastAPI backend for the MUSAFIR / THIKANA travel platform.

## Local development

1. Copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Start PostgreSQL/PostGIS: `docker compose up -d postgres`
3. Run migrations: `alembic upgrade head`
4. Start the API: `uvicorn app.main:app --reload`

### Development demo data (optional)

To populate the two demo chronicles for API integration testing:

```bash
.venv/bin/python scripts/seed_development_experiences.py
```

Idempotent and opt-in — never runs on startup.

Promise board demo pins:

```bash
.venv/bin/python scripts/seed_development_promises.py
```
