# Design

## Context

CP01 is implemented on master: `src/content/` (Zod schemas in `schemas.ts`, programs with `start_kg: { dito, partner }`, `reps` / `seconds` fields, per-person notes), `src/features/profile/` (setup with `who: "dito" | "partner"`, Dito's name prefilled), `vite.config.ts` with `registerType: "autoUpdate"`. See proposal.md for motivation and specs/ for requirements. Nothing yet reads the starting loads (CP02 first does), so changing their shape now is cheap.

## Goals / Non-Goals

**Goals:**
- Content that works for any person, with recommended picks and valid options.
- Keep CP01's behavior and tests otherwise intact.

**Non-Goals:**
- Choosing a tier from a profile, progression rules, bridge-to-hip-thrust rules (CP02).
- One database per account, logout wipe (CP07, needs an account id; CP01's profile id is created inside the database, so it cannot name it).
- Media, replacements, foods.

## Decisions

**1. Tiers instead of person keys.** `start_kg: { tier_1, tier_2 }`. `tier_1` is the larger column in `docs/CONTENT.md`, `tier_2` the lighter one. Names say nothing about who uses them. Alternative: keep `dito` / `partner`. Rejected: it ties people to shared code and blocks other users.

**2. A generic `Choice<T>` schema** `{ recommended, options, why }` with a refinement that `recommended` is in `options`. Used for the hinge slot and for starting loads that have a recommendation. Alternative: a bare `note` string. Rejected: not checkable, and the app cannot show alternatives from it.

**3. Starting load as a choice.** `tier_2` goblet squat is `{ recommended: bodyweight, options: [bodyweight, 4], why }` with `assumption: true`. Other loads are a single option. "Bodyweight" is a distinct value, not `null` (which today means both "no load" and "unknown").

**4. Hinge slot is a choice of exercise ids.** `{ recommended: "glute_bridge", options: ["glute_bridge", "hip_thrust"], why }`. `hip_thrust` is a new exercise entry in `exercises.ts`. `docs/CONTENT.md` currently has one combined row "Glute bridge to hip thrust"; its cues and why line are split by hand and need Dito's review before use. The progression rule is out of scope.

**5. Targets as data.** Replace the free-text carry note with `per: "side" | "hand" | null` next to `reps` / `seconds`, and a refinement that exactly one of `reps` and `seconds` is set.

**6. Name scan test.** A test reads every file under `src/content/` and fails on a small list of person names and labels. The test files themselves are excluded.

**7. First run asks for a name.** The setup screen drops the Dito/partner picker and the Dito prefill, keeping one name field. `who` becomes an internal default; migration is not needed because no real data exists yet (CP01 is not in use). If a stored profile has `who`, it keeps working.

**8. Persistent storage and update prompt.** `navigator.storage.persist()` is called once, errors and absence ignored. `registerType` changes to `prompt`; the Solid app registers the worker and shows a daisyUI toast with a reload action. Alternative: keep silent auto update. Rejected: a reload mid-session at the gym could lose an unsaved set.

**9. Warm-up is a choice with two flags (FB-002).** `warm_up: { recommended: "easy_bike", options: [...8 ids], why }`. Each option carries `knee_heavy` and `experienced_only`. Stair climber is `knee_heavy`; rowing machine is `experienced_only` (rounded lower back risk for beginners). A test requires the recommended option to have neither flag. Hiding options by knee mode or level is a pure function in CP02; rowing stays hidden for everyone until the level picker exists (FB-003, after launch). Alternatives: treat the heavier tier as "experienced" (mixes load with technique), or a profile switch (extra UI). Both rejected for launch. If someone has knee or back pain, recommending the recumbent bike is a CP02 decision, not content.

**10. Tiers are the start of levels (FB-003).** `tier_1` and `tier_2` stay as load columns. The tier id is a plain string key so a third tier can be added without schema changes. Level names and the picker are not decided here.

## Risks / Trade-offs

- [Warm-up options beyond easy bike are new to `docs/CONTENT.md`] → Dito approved them; they go into `CONTENT.md` first, then code. They are cardio machines, not new exercises.
- [Hand-split hip thrust content from one doc row] → mark it for Dito's review; the allowed-list test still bounds it.
- [Tier-2 bodyweight start is an assumption] → flagged in content and docs.
- [Renaming `start_kg` keys breaks CP01 tests] → update `catalog.test.ts` and `schemas.test.ts` in the same task group.
- [`who` field left in the profile type] → leave it for now; removing it is a separate cleanup with the account link in CP07.

## Migration Plan

No real data exists, so there is no data migration. If a phone already holds a profile, it is read unchanged. Rollback is reverting the change.
