# Design

## Context

Greenfield: the repo has docs and OpenSpec setup only. See proposal.md for motivation and specs/ for requirements. Constraints from the project: UI reads from Dexie, never from Supabase; content lives in `src/content/`; pure logic in `src/domain/`; Framework7 components over custom ones. Account ids do not exist until change 02.

## Goals / Non-Goals

**Goals:**
- A data layer every later change writes through, so sync (03) only adds a sender.
- Content shaped for "recommend, don't restrict" from the start.
- Nothing that blocks a later move from two users to many.

**Non-Goals:**
- Any Supabase code, auth, or network calls.
- Personal tables (`workout_sessions`, `set_logs`, ...). They need `user_id` and arrive in M1.
- Rules that decide recommendations over time (bridge to hip thrust, tier choice). Content only holds the data.

## Decisions

**1. One `repo.save` / `repo.remove` path, outbox in the same transaction.**
Rows and outbox entries (`{ id, table, row_id, op, at }`) are written in one Dexie transaction. Alternative: add the outbox in change 03. Rejected: every feature written before then would have to be revisited.

**2. One Dexie database per account id, deleted on logout.**
The name is derived from the account id (`lo-siento:<id>`). Alternative: one shared database with a `user_id` filter. Rejected: a shared database leaks data between accounts on one phone, and a mass-user app needs this boundary. Until 02, the data layer takes the account id as an argument and tests use a fixed fake id; there is no default id in app code.

**3. Test the write path with fake-indexeddb and a test-only table.**
No real tables exist yet. The test table lives in test code only and never ships.

**4. Schema-first content with Zod; content as TypeScript.**
Content is typed TS objects validated by Zod in a test. Alternative: JSON files. Rejected for 01: TS gives type inference to the UI, and the Zod test still catches bad data.

**5. A generic `Choice<T>` shape.**
`{ recommended: T, options: T[], why: string }`, validated so `recommended` is in `options`. Used for the hinge slot, starting loads and later replacements. Options are never free-form.

**6. Targets are a union.**
`{ kind: 'reps', min, max, sets }` or `{ kind: 'seconds', seconds, sets }`, each with optional `per: 'side' | 'hand'`. Alternative: treat carries as reps. Rejected: they are timed in `docs/CONTENT.md`.

**7. Starting load tiers, `tier_1` and `tier_2`.**
The first matches the larger column in `docs/CONTENT.md`, the second the lighter one. These names say nothing about who uses them. Choosing a tier is a profile concern for 02/M1; calibration (F06) adjusts from there. The goblet squat `tier_2` start is bodyweight with 4 kg as an option **(assumption)**, and the glute bridge and hip thrust are separate exercises with the bridge recommended.

**8. Allowed-list enforced by a test.**
A test derives the allowed exercise ids from one list in content and checks sessions, options and banned movements against it. The list is copied from `docs/CONTENT.md` by hand and reviewed with the content.

**9. Persistent storage via `navigator.storage.persist()`, best effort.**
Safari may evict IndexedDB for unused installed apps. 01 requests persistence and ignores refusal. Full eviction handling waits for sync (03), where the server copy is the backup.

**10. Playwright smoke test runs against the built preview.**
It loads once, sets the context offline, reloads at 390 px, and checks the session screen renders. Dev-server mode does not exercise the service worker.

## Risks / Trade-offs

- [Dexie database names depend on an account id that does not exist yet] → the account id is a plain argument; 02 only supplies the value.
- [Service worker caches stale content after updates] → use auto-update with a visible "new version" prompt in Framework7; verify in the smoke test.
- [Hand-copied allowed list drifts from `docs/CONTENT.md`] → the test names the doc in its failure message; any content change goes through review.
- [Starting loads and tier-2 bodyweight are assumptions] → marked as such in content and docs, awaiting Dito's decision before M1 uses them.
- [Outbox grows forever until 03] → acceptable; 01 stores no real data.

## Migration Plan

Greenfield: nothing to migrate. Rollback is reverting the change. Dexie version 1 is the first schema; later tables are added by new versions.
