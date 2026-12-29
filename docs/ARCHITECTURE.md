# Architecture

> **Mobile only, for now.** Side Quest is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

```
Phone (PWA)
  UI (Solid 2.0 + daisyUI, Arcade theme)
   -> Dexie (UI data source)
   -> outbox --sync--> Supabase (Auth, Postgres + RLS, Storage)
                          -> Edge Function estimate-food -> Meta Model API

Cloudflare serves the built static files (HTML/JS/CSS/media) only.
```

## Why these choices
| Part | Choice | Reason |
|---|---|---|
| UI | Solid 2.0 (`@solidjs/web`, `@solidjs/router`) | Fine-grained signals; chosen for this project |
| UI kit | Tailwind CSS 4 + daisyUI 5, custom `arcade` (Light, default) + `arcade-dark` (Dark) themes, the only two; Settings has a Dark mode switch and five color palettes on top (`src/app/palettes.css`, FB-066); fonts bundled (FB-012, FB-027) | CSS-only components, no JS to debug |
| Local | Dexie (IndexedDB) | The gym works without signal |
| Backend | Supabase | Auth, Postgres, RLS for privacy, functions to keep keys safe |
| PWA | vite-plugin-pwa | Install to home screen, cache media. Updates use `prompt` mode: a "New version ready" toast, reload only on tap (no reload mid-session). Persistent storage is requested once at start; a refusal changes nothing. |
| Hosting | Cloudflare Workers static assets (Free plan) | Free; `vite build` output only, no server-side code |

Picked for M0 (14-15 Dec 2026) after a Solid 2.0 compatibility spike (router, Dexie `liveQuery`, offline reload, a component test, daisyUI) passed. See `openspec/changes/choose-tech-stack/` for the full proposal and design.

## Sync
- Row IDs are created on the phone (UUID).
- Every write: save to Dexie, add to `outbox`.
- Send when online, when the app opens, and when it returns to the foreground. Don't rely on Background Sync (not supported on iOS).
- Conflicts: the latest `updated_at` wins. Each person only writes their own data, so conflicts are rare.
- Deletes use `deleted_at` (soft delete).
- Friend data (F42) is fetched separately and **removed from Dexie** as soon as a friend unfriends or stops sharing: the caches are replaced on every fetch.

### Restore on sign-in
- Signing in on a phone used as a guest first asks the server for the account's profile (`settleAccount` in `src/data/account.ts`). None: the phone's data moves into the account. One, and nothing logged on the phone: the account opens and the setup answers go. Both have logged data: `/login` shows a preview of each and the person picks. Until then nothing is sent, mixed or removed.
- "Use phone data" soft-deletes the account's rows and adds the phone's through the outbox, all stamped now so other phones follow. The account's profile row keeps its id and its sharing switches.
- Every sync first asks for the account's own profile. If the server has one, it replaces a profile made on this phone, and logs made here move under it.
- Then it sends the outbox, then pulls the person's own rows: everything the first time, later only changes (with a 7-day look-back for changes another phone sent late). Rows with an unsent change are never overwritten.
- Known limit: with two phones, a change one phone kept offline for more than 7 days may not reach the other until it is edited again. The server always has it.
- A phone with an account but no data yet opens `/login` ("Getting your stuff"), never setup (`src/app/gate.ts`).

Built in cp07: `src/data/sync.ts` (push/pull, tested with a fake API), `src/data/supabase.ts` (the only Supabase code), `src/data/account.ts` (one local database per account, `lo-siento:<user id>`). Setup steps: `docs/SETUP_BACKEND.md`.

## Privacy
- Every person has their own account and nobody shares a household (Dito's rule, 19 Dec). Seeing each other works through friends (F42), like Hevy.
- Default: data can only be read by its owner.
- Any signed-in person can find your name and avatar (`find_people()`, FB-057), nothing else. A follow shows nothing until you accept it.
- Friends never read raw tables. They see your name and avatar (`my_friends()`), and the safe feed (`friend_feed()`: name, session name, time, exercise and set counts) and only while `share_with_friends` is on (it starts on for new profiles, and stayed as it was for those from before FB-057). Classes and walks (`friend_moves()`: name, time and kind only) also need `share_classes_with_friends`, because people who shared before FB-049 agreed to gym sessions only. A friend's profile page (FB-053) asks `friend_progress()` each time and keeps nothing on the phone; it answers only what `share_progress` (on for new profiles since FB-083) and `share_body_weight` allow. Opening a workout asks `friend_workout()` the same way. `together_days()` says on which of the last two days a friend and I both trained, from the same shared facts only, so it never gives away a hidden class or walk. Cheers, questions and answers are checked in the database too. The old household partner rules stay in the schema but have no switch in the app.
- A RLS test is required: account B cannot read A's data while the toggle is off. `bun run test:rls` runs it on a throwaway Postgres with a small Supabase shim (`supabase/tests/`).
- Sign-up is open: any Google account. The server puts each new account alone in its own household (`set_household`), and a unique index refuses two accounts in one. `allowed_emails` is unused.
- "Delete my account" (Settings) calls the `delete-account` Edge Function: photos, all rows, then the login. The phone's database goes after the server confirms.
- Photo storage: private bucket, signed URLs.
- **Limit to understand:** RLS does not restrict the owner of the Supabase project. Anyone with access to the dashboard or the service key can read all data. The wife needs to know this. If she wants full privacy from Dito, on-device encryption is needed (not in the plan yet).

## AI calorie estimate
- Model: `muse-ember-1.1` (Meta Model API, `https://api.meta.ai/v1`). Store the model name in env.
- Called **only** from the Edge Function; `MODEL_API_KEY` is stored as a secret.
- The function must check login and limit the number of calls per day, per person and for the whole app. Only the function (service role) can count a call.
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
- **Cloudflare Free:** requests for static files are free and unlimited, and Workers Builds gives 3,000 build minutes a month (checked 22 Dec 2026).
- **SPA + privacy, not server-rendered:** only static files are served. `wrangler.jsonc` returns `index.html` for app routes. `public/_headers` gives `sw.js` and the PWA manifest `Cache-Control: no-cache` and hashed build assets long caching.
- **Public vs secret env vars:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are safe to set at Cloudflare build time — they're public by design, and privacy is enforced by RLS, not by hiding them. `MODEL_API_KEY` stays a Supabase secret and is never sent to Cloudflare (rule 4).
- **Two Solid 2.0 build tools are still prerelease**, pinned to exact versions in the lockfile: `vite-plugin-solid@3.0.0-next.27` and `@solidjs/testing-library@1.0.0-rc.2`. Move both to stable once published for Solid 2.0.
- **Bun installs packages and runs scripts**. Don't add a `packageManager` field for Bun: pnpm then refuses to run the scripts, and Cloudflare preview builds still call `pnpm run build`. Vite, Vitest and Playwright still run on Node.
