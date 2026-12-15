# Proposal: CP06 Consistency (27-28 Dec, after launch)

## Why
Problems P15-P17, P19, P20 and the North Star: complete weeks per person. No judgment, no daily streaks, no red for misses.

## What Changes
- **F20** Weekly target: any days, no schedule. A ±30-minute version (3-minute warm-up, core, the first 3 weighted exercises, no cardio) is always one tap away from Home, and is offered up front after a week that didn't reach the target.
- **F21** Consistency map on Home: this week's progress, a calendar of recent weeks (complete weeks filled in, others plain, never red), week streak, total sessions.
- **F22** Own rewards: free text per milestone (4, 8, 12 complete weeks by default, plus custom: complete weeks or total sessions), editable any time, example ideas shown as examples, a card on Home when reached, mark as claimed. A food reward gets one gentle line and is still accepted. Private by default (`shared: false`).
- **F23** Progress beyond the scale: day-one baseline questions (carrying a child, sleep, back, stairs) saved as a check-in, re-askable any time and compared with the first; load chart per exercise.
- **F25** Session complete screen: screenshot-friendly summary (session, exercises, total sets, week progress). Never shows weight or food. A share button only when the person turns it on in Settings (default off).
- **Summary** screen (own data only) with the metrics in `PRD_DETAIL.md`.

## Capabilities

### New Capabilities
- `weekly-target`, `consistency-map`, `rewards`, `beyond-scale`, `session-complete`, `summary`

### Modified Capabilities
None (the short variant is new behaviour of the session flow, covered in `weekly-target`).

## Impact
- `src/domain/consistency`, `src/domain/session` (short variant), `src/features/progress`, `src/features/session` (finish screen), Home, Settings, profile gets `share_button`.
- Everything stays on the device; partner views come in CP07.
