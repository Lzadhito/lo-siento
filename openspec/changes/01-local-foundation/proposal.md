# Proposal

## Why

M0 ("scaffold, PWA, login, Dexie, sync, RLS") is too big for one change. This change is the first slice: an installable, offline-capable app skeleton whose local data layer and content are already right, so every later milestone builds on them instead of reworking them. It is pure plumbing: no accounts, no network. The launch date moves to 20 Dec 2026, so the foundation must be small enough to finish first.

Lo Siento is built for two people (Dito and his wife) but designed so it can grow to many users. Nothing here may tie a body or a name to the repo, or block a public launch later.

## What Changes

- Scaffold Vite + React + TypeScript (strict) + Framework7 React, with `typecheck`, `test`, `build` scripts, Vitest, and a Playwright offline smoke test at 390 px.
- PWA install via vite-plugin-pwa; precache only the app shell and content. No exercise media (ExerciseDB is personal-use only, so it is out).
- Request persistent storage so the browser is less likely to evict the offline log.
- Local data conventions in Dexie: UUID made on the phone, `created_at` / `updated_at` / `deleted_at`, one database per account, wiped on logout.
- Outbox write path: one `repo.save` writes the row and an outbox entry together. Nothing sends the outbox yet (change 03).
- `src/content/`: Zod schemas, plus Session A/B, the McGill Big 3 core moves, technique points and "why this exercise" lines from `docs/CONTENT.md`.
- Content shape follows "recommend, don't restrict": every choice point has a recommended value, the other valid options, and a short reason. Options come only from `docs/CONTENT.md`.
- Starting loads are keyed by tier (`tier_1`, `tier_2`), not by person. A target is either reps or seconds, with an optional "per side" flag.
- Glute bridge and hip thrust are two separate exercises. Session A's hinge slot recommends the bridge and lists the hip thrust as an option. Goblet squat in `tier_2` recommends bodyweight and lists 4 kg as an option **(assumption)**.
- A content test fails if any exercise is not on the allowed list (back-friendly rule).
- Docs: launch date 20 Dec 2026, "build for two, design for many", ExerciseDB note, bridge/hip-thrust split.

**Out of scope:** login, households, profiles, RLS (change 02); sync sending, partner data purge (change 03); personal tables such as `workout_sessions` (M1); replacements, machines, foods; exercise media; rules for when to move from bridge to hip thrust (M1); i18n and error reporting.

## Capabilities

### New Capabilities
- `app-shell`: installable offline PWA shell, storage persistence, and the quality gates that prove it works at phone width.
- `local-data-store`: per-account local database, row conventions, and the outbox write path.
- `program-content`: validated, back-friendly program and exercise content with recommended picks and options.

### Modified Capabilities

None. There are no existing specs.

## Impact

- New: the whole `src/` tree (`app/`, `data/`, `content/`), `package.json`, Vite/PWA/Vitest/Playwright config.
- Docs edited: `CLAUDE.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/CONTENT.md`.
- Dependencies: Vite, React, TypeScript, Framework7 React, Dexie, Zod, vite-plugin-pwa, Vitest, Playwright, fake-indexeddb (dev). Supabase is not added here.
- Later changes: 02 must provide the account id that names each database; M1 adds personal tables through the same write path.
