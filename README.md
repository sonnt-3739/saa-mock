# SAA Mock

Sun* Annual Awards 2025 mock site. Next.js 16 (App Router, `cacheComponents`) + React 19 + Tailwind CSS 4 + Supabase (Auth with Google OAuth, Postgres, Storage), pnpm.

## Screens

| Route | Screen | Access |
|---|---|---|
| `/prelaunch` | Countdown to the site launch. Before `SITE_LAUNCH_AT` every other route redirects here; after it, this route redirects to `/` | Public |
| `/login` | Google sign-in, VI/EN language switcher | Public |
| `/auth/callback` | OAuth (PKCE) callback | Public |
| `/` | Homepage: event info and countdown to `NEXT_PUBLIC_EVENT_START_AT`, awards, Kudos promo | Signed in |
| `/awards-information` | Award system details with a category nav | Signed in |
| `/sun-kudos` | Kudos live board: highlights (top 5 by hearts), spotlight board, recent feed, hashtag/department filters, stats, latest 10 gift recipients, Write Kudo modal, hearts | Signed in |
| `/sun-kudos/[kudoId]` | Single kudo | Signed in |
| `/kudos/new` | Redirects to `/sun-kudos?compose=1` (opens the Write Kudo modal) | Signed in |
| `/standards`, `/profile`, `/rules` | "Coming soon" placeholders | Signed in |

Copy is available in Vietnamese (default) and English. The language is stored in the `NEXT_LOCALE` cookie.

## Setup

Requirements: Node.js, pnpm, Docker, and the Supabase CLI.

1. `pnpm install`
2. Google OAuth for the local Supabase stack: copy `supabase/.env.example` → `supabase/.env` and fill in
   `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` / `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET`. In Google Cloud Console, add
   `http://127.0.0.1:54321/auth/v1/callback` as an authorized redirect URI.
   `supabase/.env` is read only at `supabase start`; after editing it, run `supabase stop && supabase start`.
3. `supabase start`: applies `supabase/migrations/` and seeds `supabase/seed.sql` (departments, hashtags, profiles, sample kudos, hearts, gift awards).
   API `http://127.0.0.1:54321`, Studio `http://127.0.0.1:54323`, Mailpit `http://127.0.0.1:54324`.
   To rebuild the local database from scratch, run `supabase db reset`.
4. Copy `.env.example` → `.env.local` and fill in the values (see below). The publishable key comes from `supabase status -o env`.
5. `pnpm dev` → http://127.0.0.1:3100. Use `127.0.0.1`, not `localhost`. Port 3000 and Supabase ports 443xx belong to another local project.

### Environment variables (`.env.local`)

| Variable | Required | Read at | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | yes | build | Supabase API URL (`http://127.0.0.1:54321` locally) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes | build | Supabase publishable (anon) key |
| `NEXT_PUBLIC_SITE_URL` | yes | build | Public origin of the app; every absolute redirect is built from it (`http://127.0.0.1:3100` locally) |
| `NEXT_PUBLIC_EVENT_START_AT` | no | build | Event start, ISO-8601 (e.g. `2026-12-31T18:30:00+07:00`). Drives the homepage countdown and event date. Default `2026-12-17T18:30:00+07:00` |
| `SITE_LAUNCH_AT` | no | server start | Site launch, ISO-8601 (e.g. `2026-12-24T18:30:00+07:00`). Before this instant the whole site is locked to `/prelaunch`. Unset or invalid → a past default, so the site is open |

Missing required config throws instead of falling back. `NEXT_PUBLIC_*` values are inlined at build time, so rebuild after changing them. `SITE_LAUNCH_AT` is read on the server at runtime, so restarting is enough.
Secrets live only in `.env.local`, `supabase/.env`, and `e2e/.auth/`, all git-ignored.

### Prelaunch lock

- The lock lives in `src/proxy.ts`, and the decision itself is `resolvePrelaunchRedirect()` in `src/lib/auth/prelaunch-gate.ts`. It runs before the session check, so `/login` and `/auth/callback` are locked too. Redirects send `Cache-Control: private, no-store`.
- The countdown runs in the browser and updates every second. Days are capped at `99`. At zero the page reloads to `/`, and the server decides where the user goes from there.
- To open the site immediately, remove `SITE_LAUNCH_AT` (or set a past date) and restart the server.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server on `127.0.0.1:3100` |
| `pnpm build` / `pnpm start -H 127.0.0.1 -p 3100` | Production build / server |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm test` | Unit tests (Vitest, `src/**/*.test.ts`) |
| `pnpm test:integration` | Integration tests against the local Supabase (`src/**/*.integration.test.ts`); needs `supabase start` |
| `pnpm test:e2e` | Main Playwright suite on port 3100 (starts `next dev`); needs `supabase start` |
| `pnpm test:e2e:prelaunch` | Prelaunch Playwright suite: builds and serves on port 3101 with `SITE_LAUNCH_AT` in 2099 (~2–3 min) |

## Testing notes

- Integration and e2e tests read Supabase keys at runtime from `supabase status -o env`. The e2e `setup` project creates test users through the local admin API and stores the session in `e2e/.auth/`.
- The main e2e suite pins its own dates in `playwright.config.ts` (`webServer.env`): the site is open and the event is on 31/12/2026. Results therefore don't depend on `.env.local`.
  **Stop your own dev server on port 3100 before running it.** Playwright reuses a running server, and that server would apply your `.env.local` values (for example a future `SITE_LAUNCH_AT` that locks every route). Use `fuser -k 3100/tcp` to stop it.
- `e2e/prelaunch.spec.ts` runs only through `pnpm test:e2e:prelaunch`; the main config ignores it. The build it makes overwrites `.next/` (dev uses `.next/dev`, so a running dev server is unaffected).
- Playwright runs with `workers: 2` because the machine has little RAM.
- A rare `JWT issued at future` failure comes from clock skew between WSL and the Supabase containers. Rerun the test.

## Deployment (Netlify)

The app is deployed on Netlify through its Next.js adapter (OpenNext, `@netlify/plugin-nextjs`). Netlify installs the adapter automatically for Next.js sites, so the repo has no `netlify.toml` and the adapter version is not pinned (Netlify recommends this).

### Supabase (cloud)

The local stack is linked to the cloud project `jprlsxevvtpcfwkjzlue` ("SAA Mock").
1. Push migrations with `supabase db push`.
   Then load the demo data once with `supabase db query --linked -f supabase/seeds/saa-demo-data.sql`. It adds departments, hashtags, 72 fake Sunners (`@saa-demo.test` emails, so they never match a real Google sign-in), 186 kudos with hashtags and hearts, and 16 gift awards. The file refuses to run a second time. It is separate from `supabase/seed.sql`, which holds the local and e2e test data and is not pushed.
2. In the cloud project's Auth settings, set `site_url` to the Netlify URL and add it (plus any deploy-preview URLs you use) to `additional_redirect_urls`.
3. Enable the Google provider in the cloud project and register `https://jprlsxevvtpcfwkjzlue.supabase.co/auth/v1/callback` as an authorized redirect URI in Google Cloud Console.

### Netlify site

1. Create the site from the Git repository. Netlify detects Next.js; the build command is `pnpm build`, and pnpm is picked up from `pnpm-lock.yaml`.
2. Add environment variables under **Site configuration → Environment variables**, not in `netlify.toml`, because functions cannot read `netlify.toml` at runtime:

   | Variable | Value | Scopes |
   |---|---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://jprlsxevvtpcfwkjzlue.supabase.co` | Builds, Functions |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | cloud project publishable key | Builds, Functions |
   | `NEXT_PUBLIC_SITE_URL` | the Netlify production URL, e.g. `https://<site>.netlify.app` | Builds, Functions |
   | `NEXT_PUBLIC_EVENT_START_AT` | e.g. `2026-12-31T18:30:00+07:00` | Builds, Functions |
   | `SITE_LAUNCH_AT` | e.g. `2026-12-24T18:30:00+07:00` (omit to open the site) | Builds, Functions |

   `NEXT_PUBLIC_*` values are baked in at build time, so changing them needs a new deploy ("Clear cache and deploy site"). Set `NEXT_PUBLIC_SITE_URL` per deploy context if deploy previews should redirect to their own URL.
3. Deploy.

### Check after the first deploy

On Netlify, `src/proxy.ts` runs as a Netlify Edge Function, while pages, route handlers, and server actions run in Netlify Functions. Netlify's docs do not say outright that dashboard variables reach the proxy at request time, or mention Next 16's `proxy.ts` by name, so check these on the live site:

- **Prelaunch lock:** with `SITE_LAUNCH_AT` in the future, `curl -sI https://<site>/login` must return `307` with `location: /prelaunch`, and `/prelaunch` must show the countdown. If `/login` returns `200`, the proxy is not seeing `SITE_LAUNCH_AT`.
- **Auth:** Google sign-in reaches `/` and sign-out works; protected routes redirect to `/login` when signed out.
- **Write Kudo with images:** the app allows uploads up to 6 MB per request (`serverActions.bodySizeLimit`); confirm Netlify Functions accept a kudo with several images.
- **Images:** `next/image` is served through Netlify Image CDN.
