# Proposal

## Why
Four feedback items ask for the same thing: let the session remember last time and say what to do next. FB-016 (last sets as prefill), FB-017 (a guide for raising or lowering the load), FB-018 (an optional cooldown), FB-015 (which muscles still feel weak).

## What Changes
- **Prefill (FB-016).** The weight is already carried over. Reps and the number of sets now start from last time too. Everything stays editable, and nothing is logged until the check is tapped.
- **Load guide (FB-017).** Each exercise card shows "Last time" and "Today" with one plain reason: up, eased, or same and what would move it up. The finish screen's "Next time" lists every weighted exercise, not only the changed ones.
- **Fix found on the way.** After more than 2 weeks off, the 10% ease is applied after the first session back. It moves to that first session, which is what RULES.md means.
- **Cooldown (FB-018).** An optional card after cardio. It never counts toward "done" and is never asked about.
- **Weak muscles (FB-015).** Optional chips on the finish screen for the muscles trained that day. The workout then gives a marked muscle more work: one extra set, or an added exercise when the session has none (Dito, 25 Dec).

Dito chose (25 Dec, Jakarta): an easy walk plus three gentle stretches for the cooldown, and marking weak muscles by hand at the finish.

## Capabilities

### New Capabilities
- `cooldown`: the optional end-of-session cooldown and when it is reduced.
- `weak-muscles`: marking muscles that feel weak and giving them more work.

### Modified Capabilities
- `set-logging`: reps start from last time.
- `session-plan`: the set count can follow an extra set added last time.
- `load-progression`: the visible guide, and easing on the first session back.

## Impact
- Domain: new pure functions for prefill, guide and weak muscles; the break rule moves from finish to plan.
- UI: `ExerciseStep`, `FinishStep`, `SessionScreen`, `TodayScreen`.
- Content: 3 new cooldown moves in `docs/CONTENT.md` (rule 5, approved by Dito).
- Data: one nullable column on `workout_sessions`. No new table and no change to who can read what.
- Order: built on top of the P1 workout-screen fixes (FB-031 to FB-037), which touch the same files.
- Out of scope: free kg entry, removing sets, optional reps-left (FB-033 to FB-035), new load numbers.
