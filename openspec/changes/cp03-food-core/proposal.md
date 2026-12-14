# Proposal: CP03 Food core (21-22 Dec, after launch)

## Why
Problems P13, P28, P29: losing weight together while staying strong. Food logging must be fast and work offline.

## What Changes
- **F12** Daily allowance per person (Mifflin-St Jeor, TDEE, deficit, floors, protein 1.4 g/kg; no deficit if pregnant/breastfeeding). The weight used only moves when the weekly average moves by 2 kg or more.
- **F13** Log food, local paths only: "my food" in 1 tap, search the local list, and free text. Free text with numbers typed in is saved as `manual`; free text without numbers is saved with status `pending` (the AI estimate is wired in CP08). Any entry with numbers can be saved as "my food".
- **F14** Rest of today: remaining kcal/protein + 3-5 options from our own list; if over, the lightest option and "tomorrow is normal".
- **F18** Weight trend: log weight and waist, weekly averages (Monday-Sunday, Asia/Jakarta) and the change from the week before.
- A small starter food list (12 everyday items) so search has something to find. Every item is `verified: false` with `source: null` until sources are checked (CP05/CP10); the app labels them as estimates.

## Capabilities

### New Capabilities
- `daily-allowance`: calories and protein per person from the profile.
- `food-log`: the three local ways to log, my food, delete.
- `remaining-today`: what's left today and options from our list.
- `weight-trend`: weight and waist entries, weekly averages.

### Modified Capabilities
None.

## Impact
- `src/domain/nutrition`, `src/domain/body`, `src/features/food`, `src/features/body`, `src/content/foods.ts`, dock gets a Food tab.
- New assumed values go in `src/domain/constants.ts`.
- Done when: logging a known food takes < 15 seconds (one tap from my food, or type 3 letters and tap).
