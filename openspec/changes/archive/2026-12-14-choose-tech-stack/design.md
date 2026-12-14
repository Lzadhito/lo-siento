# Design

## Context

There is no code yet; the repo holds docs and OpenSpec setup only. The current stack line in `CLAUDE.md` is React + Framework7 React + Supabase. The offline, sync, privacy and AI design in `docs/ARCHITECTURE.md` does not depend on the UI framework, so most of it stays. Motivation: see proposal.md, "Why".

Facts checked on 14 Dec 2026:
- Solid 2.0.0 went stable on 17 Nov 2026. It is a breaking release: `createResource`, `batch`, `produce`, `on` and others are removed, the web runtime moved to `@solidjs/web`, and SolidStart was retired. 1.x is still available as `solid-js@v1-latest`.
- Supabase Free costs $0 and has no time limit. It pauses a project after about 7 days of low activity (an email warning comes first, and visiting the dashboard prevents the pause). It has no automatic backups. Limits: 2 projects, 500 MB database, 1 GB storage, 5 GB egress, 50k MAU.
- Netlify Free (the credit-based plan for accounts created after 4 Sep 2025) costs $0 and has no time limit. It gives 300 credits a month with no overage, and the site pauses when they run out. Costs: production deploy 15 credits, bandwidth 20 credits/GB, requests 2 credits per 10k. Preview and branch deploys are free.

## Goals / Non-Goals

**Goals:**
- One stack, written down, where every service is free for good at two users' scale.
- Keep the privacy guarantee in Postgres RLS (rule 1) and the Dexie-first data flow (rule 2).
- Prove Solid 2.0 works with the libraries M0 needs before building on it.

**Non-Goals:**
- Scaffolding the app (that's M0 proper, after this change is approved).
- SSR, server functions, SolidStart: the frontend is a static CSR SPA.
- Data export / backup feature: captured in FEEDBACK as P2, not built here.

## Decisions

### D1. Frontend: Solid 2.0, CSR-only, built with Vite — **decided, spike passed**
- Use `solid-js@2.0.5` + `@solidjs/web@2.0.5` + `vite-plugin-solid@3.0.0-next.27` + `@solidjs/router@2.0.1`. Output is static files.
- Why: Dito's choice; fine-grained signals are a good fit for set logging (tap → one number updates, no re-render of the list).
- Alternatives: React (the old plan; F7 bindings exist); Solid 1.9 (mature ecosystem, same mental model). **Solid 1.9 was the fallback if the spike (D6) failed; it did not need to be used.**
- **Spike result (tasks.md 1.1-1.7):** all four build/behavior checks passed. Two Solid 2.0 build tools are still prerelease and must be pinned to exact versions: `vite-plugin-solid@3.0.0-next.27` (its stable 2.11.17 only supports Solid 1.x) and `@solidjs/testing-library@1.0.0-rc.2` (peers on `solid-js >=2.0.0-0`; stable 0.8.10 is 1.x only). Move both to their stable release once published.
- **API changes from 1.x to know about:**
  - `tsconfig.json` needs `"jsxImportSource": "@solidjs/web"`, not `"solid-js"` — 2.0 moved the JSX runtime and `render()` there; `solid-js` alone has no `jsx-runtime` export.
  - `@solidjs/router` dropped JSX `<Router>`/`<Route>`/`<A>` components for a config object: `createRouter({ routes: [...] })`. Links are plain `<a href={paths.x}>`, auto-intercepted by delegation — no link component to import.
  - `createResource`, `batch`, `produce`, `on`, `createComputed`, `createMutable` are removed from solid-js 2.0 (confirmed absent from its type exports). None of these appear in our planned domain/UI code; `createSignal`, `createEffect`, `createMemo`, `onCleanup`, `For`, `Show` are all still present and used the same way.
  - Dexie's `liveQuery(...).subscribe()` bridges into a plain `createSignal` exactly as it did on 1.x — no change needed for our offline-first data flow.
- Note for Dito, coming from React: components run once; reactivity lives in signals. Don't destructure props; reads must happen inside JSX or effects.

### D2. UI kit: daisyUI 5 on Tailwind CSS 4, theme `cupcake`
- Set it once with `@plugin "daisyui" { themes: cupcake --default; }`. Use only cupcake (no dark theme for now). Dark mode can be added later as a second theme.
- Rule 8 becomes: "Don't design components from scratch when daisyUI already has them."
- Rule 3 (no judgment) check: cupcake's `error` color is a red. Use it only for real errors (sync, validation, pain check), never for missed sessions. That is the rule already; this just records where the red comes from.
- What F7 gave that daisyUI doesn't (daisyUI is CSS only): page transitions, swipe-back, draggable sheets, pull-to-refresh, virtual lists. **We accept losing these.** Use daisyUI `dock` for bottom nav, `modal` for sheets, and the native View Transitions API only if it's cheap. Handle iOS safe areas with `env(safe-area-inset-*)`.
- Alternative: Kobalte / Ark UI (headless Solid components). Rejected for now: one more dependency, and daisyUI covers our screens. They may come back if accessibility gaps show up (e.g. combobox for food search).

### D3. Backend: Supabase Free, unchanged
- Auth (email + password, public sign-up off), Postgres + RLS, private Storage bucket with signed URLs, Edge Function `estimate-food`.
- `supabase-js` doesn't depend on a UI framework. It stores the session in browser storage, not cookies, so it doesn't matter that Netlify and Supabase are on different domains.
- Alternative rejected: Cloudflare D1 + Workers. No RLS (breaks rule 1 as written); needs custom auth; R2 photo storage likely needs a payment method on file.

### D4. Hosting: Netlify Free, static only
- Build: `vite build`, publish `dist/`. SPA fallback via `_redirects`: `/* /index.html 200`.
- Headers (`netlify.toml`): `sw.js` and `manifest.webmanifest` get `Cache-Control: no-cache`; hashed assets get long cache.
- Credit budget: production branch = `main`; only merges there cost credits (branch/preview deploys are free, so leave them on for testing on phones). Work on a branch, merge to `main` in batches. Target ≤ 10 production deploys a month (150 credits), leaving about 7 GB of bandwidth headroom.
- Env vars at build time: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (both public, safe because of RLS). No secrets in Netlify. The model API key stays a Supabase secret (rule 4).
- Alternative: Cloudflare Workers Static Assets (no credit cap). Not chosen: it adds a second platform and Dito picked Netlify. Revisit if the credit cap is hit twice.

### D5. Unchanged pieces
Dexie (local source of truth + outbox), vite-plugin-pwa, Zod, Vitest, Playwright, TypeScript strict, and the `src/` folder layout. None of these depend on React.

### D6. Solid 2.0 compatibility spike (timeboxed: 2 hours)
Throwaway project in a scratch folder (not committed). Must prove:
1. A router (`@solidjs/router`) with 2-3 routes works on Solid 2.0, with hash-free URLs and the Netlify fallback.
2. Dexie `liveQuery` drives a Solid 2.0 signal/derived value: writing a row updates the UI with no manual refresh.
3. `vite-plugin-pwa` builds a service worker, and the app loads offline after one visit (Playwright, offline mode, 390 px).
4. A component test runs in Vitest (`@solidjs/testing-library` or equivalent on 2.0).
5. daisyUI cupcake renders a `btn`, `dock` and `modal` correctly at 390 px.

Exit rule: if any of 1-4 can't be made to work within the timebox, use Solid 1.9 (`solid-js@v1-latest`) and record why in ARCHITECTURE.md. Item 5 can't fail because of Solid.

## Risks / Trade-offs

- [Solid 2.0 is 4 weeks old; libraries and docs (and Claude's knowledge) lean 1.x] → D6 spike + fallback to 1.9; pin exact versions in the lockfile; check the official 2.0 docs before using an API.
- [Supabase pauses after ~7 idle days, e.g. over a holiday] → The app keeps working offline and the outbox waits. Dito watches for Supabase's warning email and opens the dashboard to restore. Don't add a "keep-alive" cron: whether Supabase allows it hasn't been checked.
- [No automatic backups on Supabase Free] → Each phone keeps its own data in Dexie. Add a FEEDBACK item for a "download my data" export (P2).
- [Netlify credit cap pauses the site] → Deploy budget in D4. The already-installed PWA still runs from its cache while the site is paused, but new installs and updates stop.
- [Losing F7's native-feel gestures] → Accepted; big buttons and simple screens matter more for this app than transitions.
- [Supabase project owner can read all data] → Unchanged from today; already documented in ARCHITECTURE.md "Privacy".

## Migration Plan

Docs only: update CLAUDE.md, ARCHITECTURE.md, ROADMAP.md, FEEDBACK.md in one commit. Rollback = revert the commit. The M0 scaffold starts after this change is approved and the spike passes.
