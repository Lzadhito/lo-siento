# Proposal

## Why
FB-102: "Make a quick functional and a split functional workout, like quick full body and split body. Create a selection when choosing them, and show the days a week required in the selection". Functional today trains the whole body in every session, so it already is the quick one. The split is missing, and nothing shows that Full body and Full body split are two ways to do the same thing.

After the trainer review the owner added (2 Jan 2027): "So lets follow the ascm, and refer them in the app so the user know that we follow the expert. The split should be more "ideal" while quick is the "bare minimum"". And on the full body split: "should become ideal too but no need to label ideal/minimum and put the ascm guideline btn at the top of the modal".

## What Changes
![Sketch](sketch.png)

- **One card, two ways.** Full body and Functional each get one wide card with two buttons: **Quick** and **Split**, with the days a week on the button. One tap picks it. The other packages keep their cards.
- **Built to the ACSM guidelines** (American College of Sports Medicine, 2026). Quick is the minimum: every big muscle on 2 days a week. Split is the ideal: 2 days and about 10 sets each. The cards don't carry those words.
- **The source is on top.** A button "Based on ACSM guidelines" above the cards says what Quick and Split give, the year, a link to the paper, and that the workouts are our own and not checked by ACSM.
- **Full body split gets a second leg round.** Days stay Chest, Legs, Back, Arms; the Arms day also trains the legs (table below).
- **Functional, Quick** is today's Functional: same three sessions, 2-3 days a week. Whoever follows it notices nothing.
- **Functional, Split** is new: four sessions, 4 days a week. Each leads with one kind of everyday move. Push and Pull both train the whole upper body, Climb and Carry both train the legs, so every muscle gets 2 days with a day in between.

| Day | Moves (3 sets, or 2 where marked) |
|---|---|
| Push | Dumbbell floor press, one-arm dumbbell row, half-kneeling landmine press, standing cable chest press, single-arm cable pulldown (2), triceps pushdown (2) |
| Climb | Dumbbell step-up, leg press, seated leg curl, floor get-up (2), glute bridge (2), single-leg calf raise |
| Pull | Lat pulldown, incline push-up on a bench, seated cable row, incline reverse fly (2), incline dumbbell press (2), seated dumbbell curl (2) |
| Carry | Dumbbell pick-up from a box, goblet squat to bench, front-hug carry, glute bridge, stability ball leg curl, suitcase carry (2), single-leg calf raise |

**Full body split**, only these two days change:

| Day | Moves now planned | What changes |
|---|---|---|
| Legs | Leg press, glute bridge, seated leg curl, reverse lunge, leg extension machine (2), lying leg curl (2), standing calf raise (2), seated calf raise (2) | Lying leg curl replaces hip abduction machine |
| Arms | Seated dumbbell curl, triceps pushdown, leg press, lying leg curl, glute drive machine, hammer curl (2), seated overhead triceps extension (2), standing calf raise (2) | Four leg moves added, lateral raise out, two arm moves at 2 sets |

The Arms day goes from 15 to 21 sets (about 60 to 70 minutes). Biceps and triceps still get 11 sets a week each.

- **Same tracking as the full body split:** the last day, the next one, "Done" marks, and any day one tap away.
- **Same care as Functional:** light first 4 weeks, two extra stretches, the line on when to stop. The 4 weeks are shared, so switching doesn't start them again.
- **A day with almost nothing left is skipped for now.** With "Knee hurts", Climb would have one move. The app then suggests the next day that fits, and Climb waits. This also fixes the full body split, where Legs shrinks to one glute bridge today.
- The single day "Quick functional" under "Just today" becomes **Everyday moves**, so "Quick" means one thing.

## What "quick" means here
Fewer days, with the whole body in each session, like Full body. It doesn't mean a shorter workout: a quick session has 8 moves (about 60 to 70 minutes), a split session 5 to 8. Split gives more because of the extra days. The 30-minute version stays available for both.

## How sure we are
- **The ACSM numbers come from search summaries.** The paper and acsm.org couldn't be opened from here. Someone has to check both lines against [the paper](https://doi.org/10.1249/MSS.0000000000003897) before they are shown in the app (task 1.1).
- The guidelines are for healthy adults, and Functional is also the package for aches. So the light first 4 weeks stay, and the 10 sets count from after them.
- Their strength advice, about 80% of the most you can lift once, is not followed: too heavy for beginners and sore backs.
- No new exercises. All moves are in `docs/CONTENT.md`.
- Tried on a throwaway copy with the app's own counting: see `design.md`.
- Which moves go on which day is Claude's coaching pick, not signed off by a real trainer or physiotherapist. The physiotherapist check in `docs/LAUNCH.md` covers the split too.

## Left out on purpose
- A split for the other packages, and the ACSM claim for them: the source card names Full body and Functional only.
- A warning when someone who trains 2 days picks a split. The days are on the button, and an unfinished round waits.
- The shield of FB-090. Four days fit its four quarters, so it can follow later.

## Capabilities
### New Capabilities
None.

### Modified Capabilities
- `workout-packages`: Quick and Split on one card, the ACSM source, the new Legs and Arms days, the functional split and its shared first weeks.
- `muscle-rounds`: rounds for the functional split, and days that don't fit today.

## Impact
`src/content/packages.ts`, `src/content/focus-sessions.ts`, `PackagePicker`, `MusclePicker`, `plan.ts`, `TodayScreen`, `docs/CONTENT.md`, `docs/RULES.md`, `docs/LAUNCH.md`. Works offline. No database change.
