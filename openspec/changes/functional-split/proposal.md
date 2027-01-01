# Proposal

## Why
FB-102: "Make a quick functional and a split functional workout, like quick full body and split body. Create a selection when choosing them, and show the days a week required in the selection". Functional today trains the whole body in every session, so it already is the quick one. The split is missing, and nothing shows that Full body and Full body split are two ways to do the same thing.

## What Changes
![Sketch](sketch.png)

- **One card, two ways.** Full body and Functional each get one wide card with two buttons: **Quick** and **Split**, with the days a week on the button. One tap picks it. The other packages keep their cards.
- **Functional, Quick** is today's Functional: same three sessions, 2-3 days a week. Whoever follows it notices nothing.
- **Functional, Split** is new: four sessions, 4 days a week, each one kind of everyday move.

| Day | Moves (3 sets, or 2 where marked) |
|---|---|
| Push | Dumbbell floor press, half-kneeling landmine press, standing cable chest press, Pallof press (2), triceps pushdown (2) |
| Climb | Dumbbell step-up, leg press, seated leg curl, floor get-up (2), band side walk (2), single-leg calf raise (2) |
| Pull | One-arm dumbbell row, lat pulldown, seated cable row, incline reverse fly (2), seated dumbbell curl (2) |
| Carry | Dumbbell pick-up from a box, front-hug carry, glute bridge, stability ball leg curl, incline push-up on a bench (2), suitcase carry (2), single-leg calf raise (2) |

- **Same tracking as the full body split:** the last day, the next one, "Done" marks, and any day one tap away.
- **Same care as Functional:** light first 4 weeks, two extra stretches, the line on when to stop. The 4 weeks are shared, so switching doesn't start them again.
- **A day with almost nothing left is skipped for now.** With "Knee hurts", Climb would have no moves. The app then suggests the next day that fits, and Climb waits. This also fixes the full body split, where Legs shrinks to one glute bridge today.
- The single day "Quick functional" under "Just today" becomes **Everyday moves**, so "Quick" means one thing.

## What "quick" means here
Fewer days, with the whole body in each session, like Full body. It doesn't mean a shorter workout: a quick session has 8 moves (about 60 to 70 minutes), a split session 5 to 7. The 30-minute version stays available for both.

## How sure we are
- No new exercises. All moves are in `docs/CONTENT.md`.
- Tried on a throwaway copy: the split reaches every weekly minimum for muscles at 4 days a week, by the app's own test.
- Claude reviewed the days from a trainer's point of view and changed two (`design.md`). That is not a sign-off by a real trainer or physiotherapist. Functional is also the package for aches, so the physiotherapist check in `docs/LAUNCH.md` covers the split too.

## Left out on purpose
- A split for the other packages.
- A warning when someone who trains 2 days picks a split. The days are on the button, and an unfinished round waits.
- The shield of FB-090. Four days fit its four quarters, so it can follow later.

## Capabilities
### New Capabilities
None.

### Modified Capabilities
- `workout-packages`: Quick and Split on one card, the functional split and its shared first weeks.
- `muscle-rounds`: rounds for the functional split, and days that don't fit today.

## Impact
`src/content/packages.ts`, `src/content/focus-sessions.ts`, `PackagePicker`, `MusclePicker`, `plan.ts`, `TodayScreen`, `docs/CONTENT.md`, `docs/RULES.md`, `docs/LAUNCH.md`. Works offline. No database change.
