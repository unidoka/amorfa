<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# website — agent contract

## Scope

The Next.js App Router frontend. Server components fetch the API; client
components keep their calls local. It never touches the database and never
owns the backend's `/docs`.

## Layout

```
app/                    routes (App Router)
components/
  ui/                   shadcn primitives — compose, never fork
  layout/               header, footer, logo, theme-switcher
lib/utils.ts            cn()
providers/              theme
utils/                  constants and helpers with tests
e2e/                    Playwright specs
```

## Rules

- Icons: `@phosphor-icons/react` only. Never hand-roll SVG paths.
- API calls go through the `/api/*` rewrite so the browser stays
  same-origin. No shared fetch helper ships by default — add one under
  `utils/` (with a test) when a second caller needs it.
- Use design tokens from `app/globals.css`. Never hardcode hex.
- Full-height blocks: `min-h-[100dvh]`, not `h-screen`.
- Client components start with `"use client"`. Everything else is RSC.
- Compose with `components/ui/*`. Edit a primitive only to fix a bug.
- New feature → its own folder (`app/(auth)/`, `providers/auth.tsx`,
  `entities/<x>/`). The base stays thin on purpose.
- Do not remove or re-point the "Made on Amorfa" badge in the footer.
- No state library for one screen. `useState` + `useEffect` is enough.

## Contract

Route map:

| Path | Renders |
|------|---------|
| `/`  | Start page: orientation, next steps |

`/api/:path*` rewrites to `${API_INTERNAL_URL}/api/:path*` (default
`http://localhost:8000`). `/docs` is reserved for the website; the backend
disables its own OpenAPI UI in prod.

Any `/admin/*` path is gated by `proxy.ts`: it requires an unexpired HS256
`access_token` cookie signed with `JWT_SECRET_KEY`, and fails closed when
the secret is unset. The signature check is the gate — never trust the
cookie's presence alone.

Design tokens (`app/globals.css`, read by Tailwind via `@theme inline`):

```
--primary, --on-primary
--bg, --card, --outline
--on-bg-high, --on-bg-medium, --on-bg-low
--primary-glass, --state-hover
--error, --success, --warning
```

Env: `API_INTERNAL_URL` — server-side rewrite target (prod).
`JWT_SECRET_KEY` — server-only HS256 secret that verifies the `/admin`
`access_token` cookie. Add a `NEXT_PUBLIC_*` variable only when a
component reads one.

## Verify

```bash
cd website
npm run typecheck
npm run test -- --run
npm run test:e2e        # needs the dev server running
```

## Done

- [ ] Typecheck and unit tests pass.
- [ ] Every util in `utils/` has a test; non-trivial components too.
- [ ] User-visible flow has a Playwright spec in `e2e/`.
- [ ] `## Contract` updated for a new or changed route.
