# SAA Mock

Next.js 16 (App Router) + Supabase Auth (Google OAuth). Login screen: `/login`; after sign-in users land on the homepage `/`.
Every route except `/login` and `/auth/callback` requires sign-in. Placeholder pages: `/awards-information`, `/sun-kudos`, `/standards`, `/profile`, `/rules`, `/kudos/new`.

## Setup

1. `pnpm install`
2. Google OAuth for the local Supabase stack: copy `supabase/.env.example` → `supabase/.env` and fill
   `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` / `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET`. In Google Cloud Console add
   `http://127.0.0.1:54321/auth/v1/callback` as an authorized redirect URI.
3. `supabase start` (API on `http://127.0.0.1:54321`, Studio on `http://127.0.0.1:54323`).
4. Copy `.env.example` → `.env.local` and set `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from `supabase status`.
   `NEXT_PUBLIC_EVENT_START_AT` (ISO-8601, e.g. `2026-12-17T18:30:00+07:00`) drives the homepage countdown and event date.
5. `pnpm dev` → http://127.0.0.1:3100/login

The local stack is linked to the cloud project `jprlsxevvtpcfwkjzlue` ("SAA Mock") for `supabase db push`.
Before deploying, add the production URL to `site_url` / `additional_redirect_urls` in the cloud project's Auth settings and set `NEXT_PUBLIC_SITE_URL`.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server on port 3100 |
| `pnpm build` / `pnpm start` | Production build / server |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:e2e` | E2E tests (Playwright; starts the dev server). Needs `supabase start`: the setup project creates test users via the local admin API and stores the session in git-ignored `e2e/.auth/` |
