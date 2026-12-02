# Amorfa — agent contract

Read this file, then the `AGENTS.md` next to the code you touch. That file
is the contract for that service. There is no separate docs tree.

## What this repo is

A lean, working base: FastAPI + Postgres, Next.js, aiogram. One `notes`
resource is wired end-to-end (model → migration → endpoint → page → test)
as the example to copy. Add what a feature needs, in its own module.

## Map

| Path | Service | Contract |
|------|---------|----------|
| `backend/services/main-service/` | FastAPI + SQLAlchemy + Alembic | `backend/AGENTS.md` |
| `website/` | Next.js App Router | `website/AGENTS.md` |
| `tg-bot/` | aiogram long polling | `tg-bot/AGENTS.md` |

```mermaid
flowchart LR
  Browser --> Web[website : Next.js]
  Web -->|/api/* rewrite| Api[main-service : FastAPI]
  Api --> DB[(PostgreSQL)]
  Bot[tg-bot : aiogram] -->|long polling| TG[Telegram]
```

The website never touches the DB. The bot is stateless until a feature
needs otherwise. Each service owns its own folder and its own contract.

## Run

Infra in Docker, website on the host. `next dev` on the host has instant
HMR; the website `Dockerfile` is prod-only on purpose.

```bash
docker compose -f docker-compose.dev.yml up -d
cd website && npm install && npm run dev
```

- API:      http://localhost:8000
- Swagger:  http://localhost:8000/docs (dev only, `DOCS_ENABLED=true`)
- Postgres: localhost:5432
- Website:  http://localhost:3000

Prod: `cp .env.example .env && docker compose up -d --build`.

## Verify — part of done

```bash
(cd backend/services/main-service && pytest -q)
(cd website && npm run typecheck && npm run test -- --run)
(cd tg-bot && pytest -q)
```

A change without a test is incomplete. A bug fix starts with a failing
test. Tests are deterministic and offline — mock network and Telegram.

## Rules

- Smallest diff that solves the problem. Deletion beats addition.
- No comments except WHY. English only.
- No new dependency without a strong reason. Prefer the stdlib and what
  is already in `requirements.txt` / `package.json`.
- Keep each concern in its own module. Extending is expected; the base is
  thin on purpose.
- Never commit generated output (`repomix-output*`, `.next/`, `__pycache__`).
- When behaviour changes, update the `## Contract` section of the service
  `AGENTS.md` in the same commit. Code and contract never disagree.

## Documentation contract

Docs are `AGENTS.md` files placed next to the code they describe. Agents
load the nearest one automatically, so documentation is always in context
and there is only ever one copy of a fact.

Every service `AGENTS.md` uses the same six sections:

| Section | Answers |
|---------|---------|
| `# <service> — agent contract` | title |
| `## Scope` | what this service owns, one paragraph |
| `## Layout` | where files go |
| `## Rules` | invariants an agent must not break |
| `## Contract` | what is live now: endpoints, routes, commands, env |
| `## Verify` | the exact command that proves it works |
| `## Done` | the checklist for any change |

Rules for writing them:

- One fact, one file. Never restate a rule from a parent `AGENTS.md`.
- `## Contract` describes what ships today, not plans.
- Change the code and its contract in the same commit.
- If a rule needs a diagram, the diagram is the spec.
- No `spec.md`, per-service `README.md`, `VERSION` file, or `docs/` tree.

## Adding a service

Rarely needed — add a module to an existing service first. When a new
concern truly needs its own release cadence:

1. Create `<service>/` and `<service>/AGENTS.md` from the six sections.
2. Register it in the compose files and this map.
3. Add a job to `.github/workflows/tests.yml` and gate deploy on it.
