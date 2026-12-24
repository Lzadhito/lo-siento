# Proposal

## Why
FB-002: people get bored of the same warm-up, and the machine they want may be taken. The screen lists options, but the easy bike is already selected and rowing is hidden unless the level is Going strong, so it feels like the app decides.

## What Changes
- Nothing is pre-selected. "Recommended" stays as a small hint only, and "Done, next" works with or without a pick.
- All eight warm-ups show on a normal day, at every level. Rowing no longer depends on the level; it shows a short form tip instead (assumption, needs Dito's safety sign-off).
- Unchanged: on a day when something hurts, the warm-ups that strain that part are hidden (stair climber in knee mode; arm bike, elliptical and rowing with a hurt hand; rowing with a sore back).

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `session-plan`: the warm-up is a free pick with no default selected.
- `content-catalog`: rowing carries a form tip instead of an experienced-only flag.
- `user-profile`: a level no longer changes the warm-up.

## Impact
- UI: `SimpleSteps.tsx`. Logic: `warmupChoices`, `plan.ts`, `level.ts`. Content: `exercises.ts`, `schemas.ts`.
- Docs: CONTENT.md, RULES.md, LAUNCH.md, FEEDBACK.md.
- No migration. The pick is not saved, same as before.
