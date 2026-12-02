# backend — agent contract

## Scope

Owns `main_db`, the HTTP API, and Alembic migrations. The base ships one
resource, `notes`, end-to-end. Anything else (auth, files, queues) is
added as its own module when a feature needs it.

## Layout

```
backend/
  docker-compose.yml      prod stack
  docker-compose.dev.yml  dev stack (hot reload)
  services/main-service/
    main.py               app factory, CORS, /health
    app/
      api/v1/             routers — one file per resource
      api/router.py       the only place routers are registered
      models/             SQLAlchemy models
      schemas/            Pydantic v2 request/response
      services/           business logic (create when a router grows)
    config/               logging
    database/             engine, session
    alembic/              migrations
    schema.dbml           DB schema, authoritative
    tests/                pytest suite
```

## Rules

- New resource = `models/<x>.py` + `schemas/<x>.py` + `api/v1/<x>.py`.
  Register the router only in `app/api/router.py`. Mirror `notes`.
- Never edit an applied migration. Add one:
  `alembic revision --autogenerate -m "..."`.
- Routers hold DB calls only. Past ~100 lines or mixed concerns, extract
  to `app/services/<x>.py`.
- Errors: `HTTPException` for 4xx, body `{"detail": "..."}`.
- Never log PII. Never write to another service's tables.
- Each new concern gets its own folder (`app/auth/`, `app/files/`,
  `app/tasks/`) so the base stays readable.
- A table change updates `schema.dbml` in the same commit.

## Contract

Base: `/api/v1`, JSON. `main.py` sets `root_path="/api"`.

| Method | Path            | Body         | Returns            |
|--------|-----------------|--------------|--------------------|
| GET    | `/notes`        | —            | `NoteResponse[]`   |
| POST   | `/notes`        | `NoteCreate` | `NoteResponse` 201 |
| GET    | `/notes/{id}`   | —            | `NoteResponse`     |
| PATCH  | `/notes/{id}`   | `NoteUpdate` | `NoteResponse`     |
| DELETE | `/notes/{id}`   | —            | 204                |

`GET /notes` accepts `limit` (1–200, default 50) and `offset` (≥0,
default 0).

`GET /health` → `{"status": "healthy", "service": "main-service"}`.

OpenAPI UI (`/docs`, `/redoc`, `/openapi.json`) exists only when
`DOCS_ENABLED=true`. Dev compose sets it; prod does not, so the website
owns `/docs`.

Models:

```python
class NoteCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    body:  str = Field(default="", max_length=10_000)

class NoteUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    body:  str | None = Field(default=None, max_length=10_000)

class NoteResponse(BaseModel):
    id: UUID
    title: str
    body: str
    created_at: datetime
    updated_at: datetime
```

Errors: `404 {"detail": "Note not found"}`; `422` is FastAPI validation.

Env: `MAIN_DB_USER`, `MAIN_DB_PASSWORD`, `MAIN_DB_HOST`, `MAIN_DB_PORT`,
`MAIN_DB_NAME` (required), `ALLOWED_ORIGINS`, `DOCS_ENABLED` (optional).

## Verify

```bash
cd backend/services/main-service && pytest -q
```

Real Postgres via testcontainers; migrations applied at session start.

## Done

- [ ] Router registered and reachable.
- [ ] Test added for every new endpoint behaviour.
- [ ] `schema.dbml` and `## Contract` updated for interface changes.
