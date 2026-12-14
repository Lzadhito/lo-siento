# Design

## Context
cp01b is archived. `src/content/` has programs with tiered `start_load`, warm-up choice with `knee_heavy` / `experienced_only` flags, and the "why" and cue text. The Dexie store already has `workout_sessions`, `set_logs`, `exercise_settings` and `pain_checks`, with an outbox. The profile has `sessions_per_week` but no tier. `src/domain/` only holds `profile`. Nothing reads loads yet. See proposal.md for scope.

## Goals / Non-Goals
**Goals:** a full session that works offline in a phone browser at 390 px; every rule from `docs/RULES.md` that cp02 touches is a pure function with tests written first; all tunable numbers sit in one constants file.
**Non-Goals:** swap button and machine recognition (cp04), exercise media (cp09, placeholders now), short session and weekly target (cp06), sync (cp07), level picker and its names (FB-003), session-complete share screen.

## Decisions
1. **Alternation, not a calendar.** Next session = opposite of the last finished one (A if none). Works for 2x and 3x a week, no names, no debt, and leaves room for FB-006 (optional workout day). Alternative: fixed weekday schedule. Rejected: causes "missed" states.
2. **State is derived from logs.** Knee mode, calibration state, week number and "next session" are computed from `workout_sessions`, `set_logs` and `pain_checks`, not stored as flags. Only `exercise_settings.current_weight_kg` is stored, because it is the output of progression. Alternative: a knee-mode profile flag. Rejected: it can drift from the history.
3. **Tier lives on the profile.** One new field `tier` (`tier_1` | `tier_2`). Recommended pick: `tier_1` for sex M, `tier_2` for F, shown with the other option and a reason, flagged as an assumption. Existing profiles are asked once. Body weight is never used after the first guess.
4. **Layers.** `src/domain/` pure logic: `session` (next template, warm-up filter, bridge/thrust), `week` (Mon-Sun, Asia/Jakarta, sets per week), `progression` (calibration, up, down), `safety` (danger signs, knee mode, soreness), `constants.ts`. `src/features/session` and `src/features/safety` are Solid screens reading Dexie through `useLiveQuery`.
5. **Rest timer uses timestamps.** Store `rest_ends_at`, derive the remaining time on each tick, so a sleeping screen doesn't break it. A soft beep/vibration is optional.
6. **Constants for assumptions.** `src/domain/constants.ts` holds: step sizes (machine 2.5 kg, dumbbell and carry 2 kg), 4 RIR cutoff for calibration, 10% drop for skipped over 14 days, soreness "heavy" = 4 or 5 on a 1-5 scale, knee pain 4+ stops legs, tier recommendation by sex. Each carries an `ASSUMPTION` comment so cp10 sign-off changes one file.
7. **Resume.** An open session is a `workout_sessions` row with `finished_at: null`. Opening the app resumes it.
8. **Safety copy is plain and calm.** Messages are written once in `src/features/safety/copy.ts` and tested for banned words (failed, debt, streak, missed).

## Risks / Trade-offs
- RULES.md has several assumed numbers → one constants file and a visible "assumption" note in the final report for Dito's review.
- Back safety wording is sensitive → ask Dito to read all safety copy before the dry run; general guidance only.
- Four days is tight → build order puts domain and the session loop first; screening UI polish can slip to after the dry run, but the danger-sign stop and pre-session check cannot.
- Placeholder media only → exercise screen shows cues and a machine name until cp09.

## Open Questions
- Is the "how many more could you do?" scale clear to a beginner as 0 to 5+? Check at the dry run.
