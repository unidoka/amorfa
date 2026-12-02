# tg-bot — agent contract

## Scope

One aiogram 3 bot, long polling, single file `app/bot.py`. The base ships
`/start` and `/help` so the poll → dispatch → reply → command registry
pipeline is demonstrated. Add handlers when a feature needs them.

## Layout

```
tg-bot/
  app/bot.py          the whole bot until it outgrows ~500 lines
  tests/              pytest suite
  Dockerfile
  docker-compose.yml
  docker-compose.dev.yml
  requirements.txt
```

Past ~500 lines split into `handlers/`, `filters/`, `services/`.

## Rules

- Handlers registered via decorators: `@dp.message(Command("ping"))`.
- No global mutable state. A multi-step flow uses FSM
  (`aiogram.fsm.state.State`), never module globals.
- Escape user-controlled text before sending to Telegram.
- Do not log chat ids, usernames, or message contents above `DEBUG`.
- Talk to `main-service` over HTTP with `httpx.AsyncClient` in
  `app/api.py`; never import SQLAlchemy — the bot does not own the schema.
- Stay on long polling unless the deployment needs webhooks.
- A scheduler or worker gets its own container and spec.

## Contract

Commands:

| Command  | Reply |
|----------|-------|
| `/start` | `👋 Hello, world!` |
| `/help`  | `Commands` list |

Env: `TELEGRAM_BOT_TOKEN` (required, from BotFather).
`TELEGRAM_BOT_ALLOWED_USERS` (optional) is a comma-separated user-id
allowlist applied to every message; unset means everyone, and a value
that parses to no ids denies everyone. Add `MAIN_SERVICE_URL` or cache
vars only when a feature reads them.

## Verify

```bash
cd tg-bot && pytest -q
```

Call handler coroutines directly with a `MagicMock` message whose
`.answer` is an `AsyncMock`. Never hit real Telegram.

## Done

- [ ] Every command has a test.
- [ ] `## Contract` updated for a new command or env var.
- [ ] No state, scheduler, or dependency added without a reason.
