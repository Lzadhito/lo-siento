# Architecture

> **Mobile only, for now.** Lo Siento is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

```
Phone (PWA)
  UI (Solid 2.0 + daisyUI, Arcade theme)
   -> Dexie (UI data source)
   -> outbox --sync--> Supabase (Auth, Postgres + RLS, Storage)
                          -> Edge Function estimate-food -> Meta Model API

Netlify serves the built static files (HTML/JS/CSS/media) only.
```

## Why these choices
| Part | Choice | Reason |
|---|---|---|
| UI | Solid 2.0 (`@solidjs/web`, `@solidjs/router`) | Fine-grained signals; chosen for this project |
| UI kit | Tailwind CSS 4 + daisyUI 5, custom `arcade` + `arcade-dark` themes (default, follow the phone's dark mode, fonts bundled); the older `cartoon` look and `cupcake` (calm) stay in Settings → Look (FB-012) | CSS-only components, no JS to debug |
| Local | Dexie (IndexedDB) | The gym works without signal |
| Backend | Supabase | Auth, Postgres, RLS for privacy, functions to keep keys safe |
| PWA | vite-plugin-pwa | Install to home screen, cache media. Updates use `prompt` mode: a "New version ready" toast, reload only on tap (no reload mid-session). Persistent storage is requested once at start; a refusal changes nothing. |
| Hosting | Netlify (Free plan, static build) | Free; `vite build` output only, no server-side code |

Picked for M0 (14-15 Dec 2026) after a Solid 2.0 compatibility spike (router, Dexie `liveQuery`, offline reload, a component test, daisyUI) passed. See `openspec/changes/choose-tech-stack/` for the full proposal and design.

## Sync
- Row IDs are created on the phone (UUID).
- Every write: save to Dexie, add to `outbox`.
- Send when online, when the app opens, and when it returns to the foreground. Don't rely on Background Sync (not supported on iOS).
- Conflicts: the latest `updated_at` wins. Each person only writes their own data, so conflicts are rare.
- Deletes use `deleted_at` (soft delete).
- Friend data (F42) is fetched separately and **removed from Dexie** as soon as a friend unfriends or stops sharing: the caches are replaced on every fetch.

Built in cp07: `src/data/sync.ts` (push/pull, tested with a fake API), `src/data/supabase.ts` (the only Supabase code), `src/data/account.ts` (one local database per account, `lo-siento:<user id>`). Setup steps: `docs/SETUP_BACKEND.md`.

## Privacy
- Every person has their own account and nobody shares a household (Dito's rule, 19 Dec). Seeing each other works through friends (F42), like Hevy.
- Default: data can only be read by its owner.
- Friends never read raw tables. They see only the safe feed (`friend_feed()`: name, session name, time, exercise and set counts) and only while the owner turns on `share_with_friends`. Cheers and pokes are checked in the database too. The old household partner rules stay in the schema but have no switch in the app.
- A RLS test is required: account B cannot read A's data while the toggle is off. `pnpm test:rls` runs it on a throwaway Postgres with a small Supabase shim (`supabase/tests/`).
- Sign-up is an email allowlist (`allowed_emails`), which also places each person in their household.
- Photo storage: private bucket, signed URLs.
- **Limit to understand:** RLS does not restrict the owner of the Supabase project. Anyone with access to the dashboard or the service key can read all data. The wife needs to know this. If she wants full privacy from Dito, on-device encryption is needed (not in the plan yet).

## AI calorie estimate
- Model: `muse-ember-1.1` (Meta Model API, `https://api.meta.ai/v1`). Store the model name in env.
- Called **only** from the Edge Function; `MODEL_API_KEY` is stored as a secret.
- The function must check login and limit the number of calls per day.
- Send: food text + the local reference list. No names, weight, or user id.
- Set reasoning effort as low as possible while still accurate, for cost and speed.
- Ask for JSON output with a schema, then **re-validate with Zod**:
```ts
{ items: { name: string; portion: string; kcal: number; protein_g: number }[],
  kcal_total: number, kcal_min: number, kcal_max: number, protein_g_total: number }
```
- On failure or offline: the entry is still saved with status `pending`.
- Before production: check the official documentation for request format, pricing, and data usage terms.

## Media and offline
- Precache: app shell, content, exercise media in the programs + their replacements.
- Photo source (cp09): free-exercise-db (public domain, start and end photo per exercise), 640 px WebP in `public/media/exercises/`, about 1 MB precached. The exercise screen cross-fades the two photos like a GIF. ExerciseDB V1 GIFs are personal use only, so they stay out of this public repo.

## Hosting and free-tier limits
Every service is on a permanent free plan (not a trial). Checked 14 Dec 2026.

- **Supabase Free pauses after ~7 days with no activity.** Supabase emails a warning first; opening the project in the dashboard cancels the pause. The app keeps working offline while paused; sync just waits until someone restores the project. Don't add a keep-alive cron — whether Supabase allows that hasn't been checked.
- **Supabase Free has no automatic backups.** Each phone's Dexie database is a partial backup. Settings has "Download my data" (FB-005): a JSON file of the person's own live rows, made on the phone (works offline). Never includes the friend caches, the outbox or another profile. Photos are not included (paths only). No restore yet.
- **Netlify Free gives 300 credits/month, no overage.** The site pauses for the rest of the month once they run out (an already-installed PWA keeps running from its own cache; new installs and updates stop). Costs: a production deploy is 15 credits, so budget for 10 or fewer a month. Only merges to `main` should trigger a production deploy; branch/preview deploys are free and fine to leave on for testing on a phone.
- **SPA + privacy, not server-rendered:** Netlify serves static files only, so `_redirects` needs `/* /index.html 200` for client-side routing. `sw.js` and the PWA manifest get `Cache-Control: no-cache`; hashed build assets get long caching.
- **Public vs secret env vars:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are safe to set at Netlify build time — they're public by design, and privacy is enforced by RLS, not by hiding them. `MODEL_API_KEY` stays a Supabase secret and is never sent to Netlify (rule 4).
- **Two Solid 2.0 build tools are still prerelease**, pinned to exact versions in the lockfile: `vite-plugin-solid@3.0.0-next.27` and `@solidjs/testing-library@1.0.0-rc.2`. Move both to stable once published for Solid 2.0.
