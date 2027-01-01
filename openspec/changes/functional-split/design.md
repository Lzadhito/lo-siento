# Design

## Context
A package with `muscles` already gets rounds (`splitRound` in `src/features/session/plan.ts`, `muscleRound` in `src/domain/session/session.ts`) and the day buttons (`MusclePicker`). Push & Pull shows that the labels don't have to be muscles. `easingIn` reads the sessions of one package, plus the ones merged into it.

## Goals / Non-Goals
**Goals:** the split is mostly content; saved ids and history stay as they are.
**Non-Goals:** a general "styles" system for packages; a new session type.

## Decisions
1. **New package `functional_split`**, sessions `functional_split_1` to `_4`, labels Push, Climb, Pull, Carry. `functional` keeps its id and sessions, and is what Quick means. Both ids fit the check on `profiles.workout_package`; `workout_sessions.focus` is free text. So no migration. *Instead of* a second profile field for quick or split, which would need one.
2. **Order Push, Climb, Pull, Carry** alternates upper body and legs, so no muscle is trained hard two days in a row. Pull and Carry both tire the grip, so Carry leads with the box pick-up and the front-hug carry, and the suitcase carry is last with 2 sets.
3. **Leg press on Climb**, although it isn't an everyday move. With a sore back or a knee in knee mode the step-up and get-up both become the same squat to bench. The leg press, leg curl and bridge keep the day at five moves then.
4. **`family` on a package** (`"full_body"` or `"functional"`), with `way` (`"quick"` or `"split"`). The picker groups by it, and `easingIn` counts the finished sessions of the whole family plus merged packages. Only `functional` and `functional_split` have `easeInDays`, so Full body is unaffected.
5. **Names on Today don't change:** "Functional" and "Functional split", like "Full body" and "Full body split". The words Quick and Split are only on the card.
6. **The card's buttons** say "2-3 days/week"; "2-3 days a week" breaks over two lines at 390 px, so the photo is 80 px wide and the line never wraps. Screen readers hear "Functional, Quick, 2-3 days a week". `aria-pressed` marks the one followed.
7. **A split day fits today** when at least 3 of its moves are left after the quick check. Worked out with `buildToday`, so there is no second list of rules. The suggestion is the next untrained day that fits; the day left out is switched off, not done. If no untrained day fits, a trained one that fits is suggested. A hurt hand keeps its own rule (Legs & glutes, outside the round). An open session never changes.
8. **Line after a full round:** "Every muscle trained!" stays for Full body split. Functional split and Push & Pull say "Round done!".
9. **Tags are data:** `level: "minimum" | "ideal"` on a package, and a test that holds it to its meaning. Minimum: every main muscle on at least 2 days at the fewest recommended days, and the app's weekly minimum. Ideal: at least 2 days, and 10 sets for chest, back, shoulders, front thighs, glutes and hamstrings. Calves and arms are small and get at least 6. A later change can't keep the word and lose the numbers.
10. **Sets are counted as now:** 1 for the main muscle, half for a helper. How ACSM counts helpers wasn't checked.
11. **The source card** is plain text kept in `src/content/`, so it opens with no signal; only the link needs one. It says "Based on", never "approved by".

## Checked on a throwaway copy
Weekly sets with every day done once, at normal set counts:

| | Chest | Back | Shoulders | Front thighs | Glutes | Hamstrings | Calves | Biceps | Triceps |
|---|---|---|---|---|---|---|---|---|---|
| Functional split | 11 | 11 | 10.5 | 11 | 13.5 | 10 | 6 | 7.5 | 9 |
| Full body split today | 12 | 12 | 13.5 | 8 | 8 | 4.5 | 4 | 12 | 12 |

In the functional split every muscle is trained on two days. Each Functional and Full body session trains all nine, so Quick meets 2 days from two sessions a week, with at least 6 sets for the big muscles except hamstrings (4).

| Moves left | Normal | Back hurts | Knee mode | Knee hurts today |
|---|---|---|---|---|
| Push | 6 | 5 | 6 | 6 |
| Climb | 6 | 5 | 5 | 1, so it waits |
| Pull | 6 | 6 | 6 | 6 |
| Carry | 7 | 6 | 7 | 4 |

For comparison, Legs of the full body split has 1 move left when a knee hurts today. The 30-minute version keeps the first three moves: an upper body day has a push and a pull, a leg day has no three squats in a row.

## History
The first version trained chest and back on one day each and was only above the app's minimum. A review from a trainer's point of view changed two moves; the owner's ACSM ask then needed the rebuild above.

## Risks / Trade-offs
- ["Minimum" can sound like not enough] → It is the word the owner chose, and it is what the guideline says. The source card says it is for every big muscle.
- [Someone does the ideal split only 2 days a week and gets less than Quick] → The days are on the button, and the round waits. No warning in this version.
- [The first week has 2 sets of everything, and a low-energy day less] → The tag describes a normal week.
- [Four days may be much for someone with aches] → The light first weeks apply, and Quick stays the one for whoever already follows Functional.
- [A phone with an older app version doesn't know the new id] → It shows the full body recommendation until it updates, as with any new package. Nothing is lost.
- [PR 135 adds Calisthenics to the same picker, PR 134 a shield for the full body split] → Both touch `PackagePicker` or `MusclePicker`. Build this after they are merged or dropped.
