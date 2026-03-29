# PostgreSQL API (Therapist-first migration)

This service is the first phase of replacing Supabase data access with direct PostgreSQL.

## What is included

- FastAPI + SQLAlchemy backend
- PostgreSQL schema for therapist flow
- JWT-based auth dependency (custom backend auth)
- Therapist endpoints:
  - `GET /therapist/children`
  - `GET /therapist/children/{ref_id}/profile`

## Run locally

1. Create database `aucare` in PostgreSQL.
2. Apply schema:

```sql
-- run file: backend/api/schema.sql
```

3. Install dependencies:

```bash
pip install -r backend/api/requirements.txt
```

4. Set env vars:

- `DATABASE_URL=postgresql+psycopg2://postgres:postgres@localhost:5432/aucare`
- `JWT_SECRET=replace-with-strong-secret`

5. Start API:

```bash
uvicorn app.main:app --reload --app-dir backend/api
```

## Notes

- This is therapist-module first migration.
- Frontend still contains Supabase calls in other modules and must be migrated incrementally.
- Next step is replacing therapist page reads with these API endpoints and then migrating writes.
