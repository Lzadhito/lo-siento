# Proposal

## Why

M0 ("scaffold, PWA, login, Dexie, sync, RLS") is too big for one change. This is its first slice: an installable, offline-capable app whose local data layer and program content are right from the start, so every later checkpoint builds on them instead of reworking them. It is pure plumbing: no accounts, no network. The launch date is now 20 Dec 2026, so the foundation has to be small.

Lo Siento is built for two people but designed for many. Nothing here may tie a body or a name to the repo, or block more users later.

The frameworks (Solid 2.0, Tailwind 4 + daisyUI `cupcake`, Vite, Vitest, Playwright) are already scaffolded, so this change plans the work on top of them and does not re-plan the scaffold.

## What Changes

- PWA shell on the existing scaffold: vite-plugin-pwa, installable, precache of the app shell and content only, Netlify static-hosting files (SPA redirect, cache headers). No exercise media (ExerciseDB is personal-use only, so it is out).
- Request persistent storage so the browser is less likely to evict the offline log; refusal is harmless.
- Local data conventions in Dexie: UUID made on the phone, `created_at` / `updated_at` / `deleted_at`, one database per account, wiped on logout.
- One write path: saving or deleting a row also writes an outbox entry in the same transaction. Nothing sends the outbox yet (sync comes with the backend checkpoint).
- A way for Solid screens to read live Dexie data reactively.
- `src/content/`: Zod schemas plus Session A/B, the McGill Big 3 core moves, technique points and "why this exercise" lines from `docs/CONTENT.md`.
- "Recommend, don't restrict": every choice point has a recommended value, the other valid options and a short reason. Options come only from `docs/CONTENT.md`.
- Starting loads are keyed by tier (`tier_1`, `tier_2`), not by person. A target is either reps or seconds, with an optional "per side/hand" flag.
- Glute bridge and hip thrust are separate exercises. Session A's hinge slot recommends the bridge and lists the hip thrust. Goblet squat in `tier_2` recommends bodyweight and lists 4 kg **(assumption)**.
- A content test fails on any exercise outside the allowed list or from the banned list (back-friendly rule).
- Docs: launch date 20 Dec 2026, "build for two, design for many", ExerciseDB note, tier and bridge/hip-thrust updates.

**Out of scope:** scaffolding itself; login, households, profiles and RLS; sync sending and the partner data purge; personal tables such as `workout_sessions` (added by the checkpoint that first uses them); replacements, machines, foods; exercise media; rules for moving from bridge to hip thrust; i18n and error reporting.

## Capabilities

### New Capabilities
- `app-shell`: installable offline PWA, storage persistence, static hosting files, and quality gates at phone width.
- `local-data-store`: per-account local database, row conventions, outbox write path, reactive reads.
- `program-content`: validated, back-friendly program content with recommended picks, options and tiered loads.

### Modified Capabilities

None. There are no existing specs.

## Impact

- New code under `src/app`, `src/data`, `src/content`, plus PWA and Netlify config. Dependencies already present: Solid, Tailwind/daisyUI, Dexie, Zod, vite-plugin-pwa, Vitest, Playwright; adds `fake-indexeddb` (dev).
- Docs edited: `CLAUDE.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/CONTENT.md`.
- Overlaps master's `cp01-local-foundation` stub, which also puts local profiles and every `DATA_MODEL.md` table in this slice. This change leaves those out; the stub is superseded and should be removed or edited by the user.
- Later: the account id that names each database comes from the backend/auth checkpoint.
