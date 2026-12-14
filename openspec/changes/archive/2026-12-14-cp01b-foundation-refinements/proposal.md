# Proposal

## Why

CP01 (local foundation) is built and archived: Solid shell, PWA, Dexie store with outbox, content catalog, local profile. Since then three decisions changed the plan: Lo Siento is built for two people but designed for many; launch is now 20 Dec 2026 (was 4 Jan 2027); and every choice in the app should come with a recommended pick plus a few valid options (flexible, but no choice overload or unknown unknowns for beginners). The current content and first-run screen still hard-code two people and one fixed option per slot. Fixing that is cheap now and expensive after CP02 builds on it.

## What Changes

- Content: starting loads are keyed by tier (`tier_1`, `tier_2`) instead of `dito` / `partner`. No person names anywhere in `src/content/`.
- Content: a generic choice shape (recommended value, other valid options, short reason). Options come only from `docs/CONTENT.md`.
- Content: glute bridge and hip thrust become two separate exercises. Session A's hinge slot recommends the bridge and lists the hip thrust as an option.
- Content: goblet squat starting load for `tier_2` recommends bodyweight and lists 4 kg as an option **(assumption)**.
- Content: a target is reps or seconds, and a carry says "per hand" or "per side" as data, not as a note.
- Content: the 5-minute warm-up becomes a choice of 8 options (easy bike recommended). Stair climber is hidden in knee mode and rowing machine is for experienced users only; both are flagged in data, and the filtering is built in CP02 **(FB-002)**.
- Content: tiers are the start of workout levels **(FB-003)**; the shape stays open for more than two. The level picker and its names are CP02 or later.
- First run: "Who is using this phone?" no longer offers fixed people. It asks for a name and goes through profile setup.
- App shell: ask for persistent storage once, and show a reload prompt for new versions instead of updating silently.
- Docs: launch date 20 Dec 2026 (also `docs/FEEDBACK.md` and the other change proposals), "build for two, design for many", ExerciseDB personal-use note, tiers and bridge/hip-thrust split.

**Out of scope:** choosing a tier or level from the profile, and hiding warm-up options by knee mode or level (CP02, where loads and the session are first used); rules for moving from bridge to hip thrust (CP02); one database per account and wipe on logout (needs an account id, so it belongs with login in CP07); exercise media (CP09); replacements and foods.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `content-catalog`: tiered starting loads, recommended-pick choices, separate bridge and hip thrust, structured targets, no person names.
- `user-profile`: first-run screen asks for a name instead of picking a fixed person.
- `app-shell`: persistent storage request and visible update prompt.

## Impact

- Code: `src/content/` (schemas, programs, exercises, tests), `src/features/profile/` (setup screen and form), `src/app/` (update prompt), `vite.config.ts` (update mode).
- Anything reading `start_kg.dito` / `start_kg.partner` must switch to tiers; CP02 has not built on it yet.
- Docs: `CLAUDE.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/CONTENT.md`.
