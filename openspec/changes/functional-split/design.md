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
9. **A test holds the packages to the guideline**, by `way`; no tag is shown or stored. Quick: every main muscle on at least 2 days at the fewest recommended days, and the app's weekly minimum. Split: at least 2 days, and 10 sets for chest, back, shoulders, front thighs, glutes and hamstrings. Calves and arms are small and get at least 6.
10. **Sets are counted as now:** 1 for the main muscle, half for a helper. How ACSM counts helpers wasn't checked.
11. **The source card** is plain text kept in `src/content/`, so it opens with no signal; only the link needs one. It says "Based on", never "approved by".

## Checked on a throwaway copy
Weekly sets with every day done once, at normal set counts:

| | Chest | Back | Shoulders | Front thighs | Glutes | Hamstrings | Calves | Biceps | Triceps |
|---|---|---|---|---|---|---|---|---|---|
| Functional split | 11 | 11 | 10.5 | 11 | 13.5 | 10 | 6 | 7.5 | 9 |
| Full body split, planned | 12 | 12 | 10.5 | 11 | 10.5 | 11 | 6 | 11 | 11 |
| Full body split today | 12 | 12 | 13.5 | 8 | 8 | 4.5 | 4 | 12 | 12 |

In both planned splits every muscle is trained on at least two days. Each Functional and Full body session trains all nine, so Quick meets 2 days from two sessions a week, with at least 6 sets for the big muscles except hamstrings (4).

| Moves left | Normal | Back hurts | Knee mode | Knee hurts today |
|---|---|---|---|---|
| Push | 6 | 5 | 6 | 6 |
| Climb | 6 | 5 | 5 | 1, so it waits |
| Pull | 6 | 6 | 6 | 6 |
| Carry | 7 | 6 | 7 | 4 |
| Chest | 5 | 5 | 5 | 5 |
| Legs | 8 | 8 | 7 | 1, so it waits |
| Back | 5 | 4 | 5 | 5 |
| Arms | 8 | 7 | 8 | 5 |

The 30-minute version keeps the first three moves: each functional upper body day has a push and a pull, and Arms has a curl, a pushdown and the leg press.

## History
The first version trained chest and back on one day each and was only above the app's minimum. A review from a trainer's point of view changed two moves; the owner's ACSM ask then needed the rebuild above, first for Functional and then for the full body split.

## Risks / Trade-offs
- [The Arms day is now half legs, but is called Arms] → The owner asked for an arm day (FB-091), and the button has room for one word. Its line on Today says "Arms, and a second round for the legs".
- [People on the full body split see two days change] → Session ids stay, so the round and the history go on. An open session keeps its moves.
- [Hip abduction leaves the full body split] → It stays in Swap. Hamstrings needed the sets more.
- [Someone does the ideal split only 2 days a week and gets less than Quick] → The days are on the button, and the round waits. No warning in this version.
- [The first week has 2 sets of everything, and a low-energy day less] → The source card describes a normal week.
- [Four days may be much for someone with aches] → The light first weeks apply, and Quick stays the one for whoever already follows Functional.
- [A phone with an older app version doesn't know the new id] → It shows the full body recommendation until it updates, as with any new package. Nothing is lost.
- [PR 135 adds Calisthenics to the same picker, PR 134 a shield for the full body split] → Both touch `PackagePicker` or `MusclePicker`. Build this after they are merged or dropped.
