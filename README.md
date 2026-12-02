# Amorfa — AI coding without tech debt

A lean, working base: FastAPI + Postgres, Next.js, aiogram. One `notes`
resource is wired end-to-end as the example every new feature copies.

Documentation is colocated `AGENTS.md` files — one per scope, auto-loaded
by agents, no separate docs tree. Start at [`AGENTS.md`](AGENTS.md).

## Quickstart

```bash
# infra in Docker — backend + bot, hot reload
docker compose -f docker-compose.dev.yml up -d

# website on the host — instant HMR
cd website && npm install && npm run dev
```

- API:      http://localhost:8000
- Swagger:  http://localhost:8000/docs
- Postgres: localhost:5432
- Website:  http://localhost:3000

## Verify

```bash
(cd backend/services/main-service && pytest -q)
(cd website && npm run typecheck && npm run test -- --run)
(cd tg-bot && pytest -q)
```

## Prod

```bash
cp .env.example .env
docker compose up -d --build
```

Pushing to `main` deploys via `.github/workflows/deploy.yml`: it diffs
against the previously-deployed commit and rebuilds only what changed.
