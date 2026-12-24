# Proposal

## Why
Seven P1 notes from using the workout screen on a phone (FB-031 to FB-037). The swap sheet opens broken, its icon is hard to hit, and the screen asks for answers people don't always have.

## What Changes
- **FB-031** The swap sheet is pinned to the bottom of the screen. It was stuck inside the exercise card: the card's pop animation leaves a CSS transform behind, and a transformed parent traps `position: fixed`.
- **FB-032** The small round icon becomes a full-size "Swap" button.
- **FB-033** A set can be checked off without picking reps left. It is saved as "not answered", never as a guessed number.
- **FB-034** A "−" button next to the "+" under the sets takes one set off for today. Logged sets are never removed, and at least one set stays.
- **FB-035** Tap the kg between − and + to type any weight. It applies to the sets still to log.
- **FB-036** The swap sheet has a "Muscle group" picker, set to the current exercise's group. Another group shows that group's exercises.
- **FB-037** "How sore are you?" is optional: one row, 0 to 5.

### Found on the way
- Replacements lost their `uses_hands` and `loads_back` flags when turned into exercises, so on a sore-back day the swap sheet could offer the standing cable press. The flags are now kept.
- After a swap, the original exercise was not offered again. It is now.
- An exercise already in today's session is no longer offered (picking it made one of the two disappear).
- A swapped exercise uses its own target (a carry counts seconds, 20 s per side for the suitcase carry).

## Capabilities

### Modified Capabilities
- `exercise-swap`: muscle group picker, what is offered, sheet position.
- `set-logging`: optional reps left, typed weight, add and remove a set, optional soreness.
- `safety-screening`: optional soreness on a 0-5 scale.
- `load-progression`: what an unanswered reps left means.

## Impact
- UI: `ExerciseStep.tsx`, `SwapDialog.tsx`, `FinishStep.tsx`, `SessionScreen.tsx`.
- Logic: `swap.ts`, `plan.ts`, `src/domain/progression/progression.ts`, content index.
- Data: no migration. `reps_in_reserve` and `soreness` were already nullable.
- No new exercises (CLAUDE.md rule 5).
