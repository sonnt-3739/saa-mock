@AGENTS.md

# SAA Mock — project rules

Next.js 16 App Router (`src/`, `cacheComponents` on) + React 19 + Tailwind CSS 4 + Supabase Auth via `@supabase/ssr`, pnpm.
Screens come from MoMorph specs with Figma designs. Setup and scripts: see `README.md`.

## Commands
- `pnpm dev` (port **3100**, host `127.0.0.1`), `pnpm build`, `pnpm start -H 127.0.0.1 -p 3100`
- `pnpm typecheck`, `pnpm lint`, `pnpm test` (Vitest, `src/**/*.test.ts`), `pnpm exec playwright test`
- Local Supabase: `supabase start|stop|status` (ports 54321–54324; Studio 54323, Mailpit 54324)

## Environment and ports
- Port 3000 and Supabase 443xx belong to another local project (pma); never reuse them.
- Never delete or recreate the project root folder: running MCP servers and Claude Code keep the old cwd and break (`getwd` errors) until the session restarts. Scaffold into a temp dir and move files in.
- `supabase/config.toml` reads secrets with `env(...)` from `supabase/.env`; values are read **only at `supabase start`**. After editing `supabase/.env`, run `supabase stop && supabase start`. Check what the auth server really uses (e.g. the `client_id` in the `/auth/v1/authorize` redirect) instead of assuming.
- `supabase link` writes service version pins to `supabase/.temp/*-version`; a pin with no published image (e.g. `rest-version`) breaks `supabase start` — delete that pin file (it is a git-ignored cache).
- Secrets live only in `.env.local`, `supabase/.env` and `e2e/.auth/` (all git-ignored). Read keys at runtime (`supabase status -o env`); never print, commit or hard-code them. `.env.example` files list keys without values.

## Next.js 16 specifics
- Middleware is `src/proxy.ts` (exported `proxy`). Read `node_modules/next/dist/docs/` before using an API you are unsure of.
- With `cacheComponents`, reading `cookies()`/`searchParams` outside `<Suspense>` errors; pages that are fully per-request (auth-gated, locale cookie) export `export const instant = false`.
- Prefer `next.config.ts` `redirects()` over a page that only calls `redirect()`.
- Next rewrites a redirect `Location` that targets the server's own origin into a relative path. Never canonicalize hosts (localhost ↔ 127.0.0.1) in the proxy — it loops. Do host switching in the browser (see `canonical-host-redirect.tsx`).
- `request.nextUrl.origin` may not be the host the browser used. Build every absolute redirect from `NEXT_PUBLIC_SITE_URL` via `toSiteUrl()` (`src/lib/site-url.ts`).

## Auth rules
- Route protection is default-deny: everything except `PUBLIC_PATH_PREFIXES` (`/login`, `/auth/callback`) requires a session (`src/lib/auth/auth-routes.ts`). Pages re-check the session too; don't rely on the proxy alone.
- Check sessions with `supabase.auth.getClaims()`, not `getSession()`.
- Any user-controlled redirect target goes through `toSafeRedirectPath()`; it must reject `//`, backslashes, control chars and paths that normalize to `//host` (dot segments), and never throw. Add a test for every new bypass idea.
- Responses that set auth cookies send `Cache-Control: private, no-store`; when the proxy redirects, copy refreshed cookies and cache headers onto the redirect.
- Sign-out uses `signOut({ scope: "local" })` (only the current device).
- Required config fails loudly (throw) instead of falling back to localhost.

## Code conventions
- kebab-case file names that say what the file does; files under 200 lines; no comments that narrate code.
- Server data in `page.tsx`/`layout.tsx`; presentational components receive typed props. Shared client hooks get their own module.
- All visible copy comes from per-locale message dictionaries in `src/lib/i18n/*-messages.ts` (`vi` default, `en`); locale from the `NEXT_LOCALE` cookie via `getRequestLocale()`. Every dictionary has a VI/EN key-parity test.
- Static content data (e.g. award categories) lives in typed modules under `src/lib/<domain>/` with tests for slugs/links.
- Time-dependent UI computes on the client after mount (no hydration mismatch), uses pure tested helpers (`compute-countdown.ts`), and takes its target from an ISO-8601 env var with a safe default.
- Menus/dialogs: correct ARIA roles, Escape and outside-click close, focus returns to the trigger, arrow keys move between menu items.

## MoMorph / Figma workflow
- Specs: MoMorph MCP `download_screen_spec(screenId, "csv")`. Design values: the **figma-mcp-rust** server (Figma Desktop plugin, port 1994). Never guess visual values; export unexposed gradients as SVG to read stops. `save_screenshots` output paths must be inside the project.
- Find frames by name with `search_nodes`; export a reference render first; skip layers that are hidden in the render.
- For large frames, extract design notes + assets in one pass into the plan folder (`.takumi/outputs/plans/<plan>/data/`), then build from those notes.
- Copy precedence: spec text over design text (typos, labels, truncation rules); design over spec for layout and visuals. Record every decision in the plan's `clarifications.md` (`- Q: … → A: …`), and ask the user about real conflicts (dates, venues, scope).
- Behavioural screens use `e2e-red-first`: write the Playwright screen test against an agreed selector contract (testids/roles), prove a real assertion failure, then build until green. Then compare a production-build screenshot with the Figma render at the design width.

## Testing rules
- Write the failing test first; a missing module or import error is not RED — add a stub and see assertions fail.
- Judge a run by its exit code and the `Test Files` line, not a filtered `Tests` count: a file that fails to load adds no tests. Vitest resolves the `@/` alias via `vitest.config.ts`.
- Playwright: `workers: 2` (low RAM). A `setup` project creates test users through the local admin API and saves `e2e/.auth/user.json`; logout tests use their own user. Scope `role="alert"` queries to `main` (Next's route announcer is also an alert). Use `baseURL`, not hard-coded hosts. Use `page.clock` for time.
- Test the OAuth callback end-to-end with a magic link from Mailpit (real PKCE code) instead of mocking it.
- Before screenshots or curl checks, make sure no stale dev server holds port 3100 (`fuser -k 3100/tcp`), and confirm the server you hit is the one you started. When checking redirects, read the raw `Location` header, not the client-resolved URL.

## Delivery
- Conventional commits, one short English subject line; never commit secrets. Commit and push only when asked.
- Changes to auth, sessions, redirects or config get an independent review before publishing; act on every finding with a test.
