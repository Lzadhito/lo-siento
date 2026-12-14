# Design

## Context

The scaffold exists: Solid 2.0 (`@solidjs/web`, `@solidjs/router`), Tailwind 4 + daisyUI 5 `cupcake`, Vite, Vitest, Playwright; `vite-plugin-solid` and `@solidjs/testing-library` are pinned prereleases (see `docs/ARCHITECTURE.md`). See proposal.md for motivation and specs/ for requirements. Project constraints: the UI reads from Dexie, never from Supabase; content lives in `src/content/`; pure logic in `src/domain/`; daisyUI components over custom ones. No account id exists yet.

## Goals / Non-Goals

**Goals:**
- A data layer every later checkpoint writes through, so sync only adds a sender.
- Content shaped for "recommend, don't restrict" from the start.
- Nothing that blocks a move from two users to many.

**Non-Goals:**
- Supabase code, auth, network calls.
- Personal tables (`workout_sessions`, `set_logs`, ...) and profiles; they need `user_id` and arrive with the checkpoint that first uses them.
- Rules that choose recommendations over time (bridge to hip thrust, tier choice). Content only holds the data.

## Decisions

**1. One `repo.save` / `repo.remove` path, outbox in the same transaction.**
Outbox entries are `{ id, table, row_id, op, at }`. Alternative: add the outbox with sync. Rejected: every feature written before then would be revisited.

**2. One Dexie database per account id, deleted on logout.**
Named `lo-siento:<id>`. Alternative: one shared database filtered by `user_id`. Rejected: it leaks data between accounts on one phone, and a many-user app needs this boundary. Until accounts exist the opener takes the id as an argument; tests use a fixed fake id and app code has no default id.

**3. Tables are passed in, not hard-coded.**
The opener takes table definitions, so each checkpoint adds its own tables with a new Dexie version. 01 tests the path with a test-only table that never ships. Alternative: define all `DATA_MODEL.md` tables now. Rejected: they need `user_id` and profiles, which are out of scope.

**4. Live reads through a small Solid primitive over Dexie `liveQuery`.**
Wrapped as a reactive resource/signal so screens never touch Dexie subscriptions directly. The archived spike showed `liveQuery` works with Solid 2.0. Alternative: manual refetch after each write. Rejected: easy to forget.

**5. Content as typed TS validated by Zod in a test.**
Alternative: JSON files. Rejected for now: TS gives inferred types to screens, and the test still catches bad data. `build` runs the content test first.

**6. A generic `Choice<T>`: `{ recommended, options, why }`.**
A refinement checks `recommended` is in `options`. Used for the hinge slot and starting loads, and reusable for replacements later. Options are never free-form.

**7. Targets are a union.**
`{ kind: 'reps', min, max, sets }` or `{ kind: 'seconds', seconds, sets }`, each with optional `per: 'side' | 'hand'`. Carries are timed in `docs/CONTENT.md`, so treating them as reps would be wrong.

**8. Starting-load tiers `tier_1` and `tier_2`.**
`tier_1` matches the larger column in `docs/CONTENT.md`, `tier_2` the lighter one. Names say nothing about who uses them; choosing a tier is a later profile concern, and calibration adjusts from there. Goblet squat `tier_2`: bodyweight recommended, 4 kg an option **(assumption)**. Glute bridge and hip thrust are separate; the bridge is recommended.

**9. Allowed list enforced by a test.**
One list of allowed exercise ids and one of banned movements, both from `docs/CONTENT.md`, checked against sessions and every option. A person-name scan over `src/content/` guards against names in content.

**10. Persistent storage is best effort.**
`navigator.storage.persist()` is requested once; refusal and absence are ignored. Safari can still evict unused installed apps, so full handling waits for sync, where the server copy is the backup.

**11. PWA update mode is "prompt".**
A daisyUI toast offers a reload, so a rebuild never swaps code mid-session at the gym.

**12. Offline test runs against the built preview.**
Dev-server mode does not exercise the service worker, so the Playwright test builds, previews, loads once, goes offline, reloads at 390 px and checks the home screen.

## Risks / Trade-offs

- [Database names depend on an account id that does not exist yet] → the id is a plain argument; the auth checkpoint only supplies the value.
- [Service worker serves stale content] → prompt-mode updates, `no-cache` on `sw.js` and the manifest, checked in the offline test.
- [Hand-copied allowed list drifts from `docs/CONTENT.md`] → test messages name the doc; content changes go through review.
- [Tier-2 bodyweight start and the tier loads are assumptions] → marked as such in content and docs until Dito decides.
- [Solid prerelease build tools] → pinned exactly; move to stable when published.
- [Outbox grows until sync exists] → acceptable; 01 stores no real data.

## Migration Plan

Nothing to migrate: no application data exists. Dexie version 1 is the first schema; later tables arrive as new versions. Rollback is reverting the change.
