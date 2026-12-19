# Proposal

## Why
Dito asked to pick the session before starting it: the recommendation by default, but sometimes a day that focuses on chest, upper body, legs, core or "functional" muscles. Today the app only offers the next of A or B. Dito chose ready-made focus sessions (19 Dec decision card) over free muscle chips, so each list can be checked for back safety and balance.

## What Changes
- /today gets a "Pick your session" choice. **Recommended** (today's A or B, exactly as now) is selected by default; starting without touching it works like today.
- Five ready-made focus sessions, built **only from exercises already in `docs/CONTENT.md`** (program exercises and approved replacements, rule 5): Upper body, Chest, Legs & glutes, Core, Functional. Lists are in `design.md`.
- A focus session uses the same session screen, sets rule, progression, swaps, knee mode, short version and warm-up/core/cardio as A and B.
- A focus session counts toward the week and achievements, but does **not** move the A/B rotation: after a Legs day, the recommendation is still the A or B that was due.
- Knee safety: when the knee check says stop legs, Legs & glutes is not offered that day and the app points to Upper body; other sessions skip their leg moves as A/B already do.
- The session row stores the focus (`focus` column, nullable), so resume, history and sync know which list was done.

## Capabilities

### New Capabilities
- `session-focus`: picking today's session from the recommendation or a ready-made focus list.

### Modified Capabilities
- `session-plan`: next session still alternates A and B, but focus sessions don't count for the alternation.

## Impact
- Content: `src/content/focus-sessions.ts` (new, lists of existing ids only), `docs/CONTENT.md` section "Focus sessions". No new exercises.
- Domain: `src/domain/session/` focus list picking and rotation rule, with tests.
- UI: `src/features/session/TodayScreen.tsx` (picker), `plan.ts` (`buildToday` takes a focus), `SessionScreen.tsx`, `actions.ts`, recap and partner labels ("Legs & glutes" instead of "Session A").
- Data: `WorkoutSession.focus` in Dexie and one Supabase migration adding a nullable `focus` text column to `workout_sessions` (no RLS change). Dito applies it, like earlier migrations.
- Coordination: another thread is editing /today right now; this builds on top of it once merged.
