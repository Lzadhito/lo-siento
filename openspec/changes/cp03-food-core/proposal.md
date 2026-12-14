# Proposal: CP03 Food core (21-22 Dec, after launch)

## Why
Problems P13, P28, P29: losing weight together while staying strong. Food logging must be fast and work offline.

## What Changes
- **F12** Daily allowance per person (Mifflin-St Jeor, TDEE, deficit, floors, protein 1.4 g/kg; no deficit if pregnant/breastfeeding).
- **F13** Log food, local paths only: "my food" in 1 tap, search the local list, and free text saved with status `pending`. The AI estimate is wired in CP08.
- **F14** Rest of today: remaining kcal/protein + 3-5 options from our own list; if over, the lightest option and "tomorrow is normal".
- **F18** Weight trend: weekly average + waist.

## Capabilities

### New Capabilities
- `nutrition/daily-allowance`
- `nutrition/food-log`
- `nutrition/remaining-today`
- `body/weight-trend`

### Modified Capabilities
None.

## Impact
- `src/domain/nutrition`, `src/features/food`.
- Starter food list items without a source are `verified: false` (source check in CP10).
- Done when: logging a known food takes < 15 seconds.
