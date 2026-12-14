# Proposal: CP06 Consistency (27-28 Dec, after launch)

## Why
Problems P15-P17, P19, P20 and the North Star: complete weeks per person. No judgment, no daily streaks, no red for misses.

## What Changes
- **F20** Weekly target: free days, ±30-minute version, offer of a short session after a missed week.
- **F21** Consistency map: calendar of complete weeks, week streaks, total sessions on the main screen.
- **F22** Own rewards: free text per milestone (4, 8, 12 weeks + custom), reminder when reached; wife's rewards private by default.
- **F23** Progress beyond the scale: load chart, day-one baseline questions. Monthly photos later.
- **F25** Session complete screen: screenshot-friendly for Dito; wife has no share button; never shows weight or food.
- Summary screen with own-data metrics from `PRD_DETAIL.md`.

## Capabilities

### New Capabilities
- `consistency/weekly-target`
- `consistency/consistency-map`
- `consistency/rewards`
- `progress/beyond-scale`
- `training/session-complete`

### Modified Capabilities
None.

## Impact
- `src/domain/week` (Monday-Sunday, Asia/Jakarta). Everything stays on the device; partner views come in CP07.
