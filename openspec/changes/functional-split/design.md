# Design

## Context
A package with `muscles` already gets rounds (`splitRound` in `src/features/session/plan.ts`, `muscleRound` in `src/domain/session/session.ts`) and the day buttons (`MusclePicker`). Push & Pull shows that the labels don't have to be muscles. `easingIn` reads the sessions of one package, plus the ones merged into it.

## Goals / Non-Goals
**Goals:** the split is mostly content; saved ids and history stay as they are.
**Non-Goals:** a general "styles" system for packages; a new session type.

## Decisions
1. **New package `functional_split`**, sessions `functional_split_1` to `_4`, labels Push, Climb, Pull, Carry. `functional` keeps its id and sessions, and is what Quick means. Both ids fit the check on `profiles.workout_package`; `workout_sessions.focus` is free text. So no migration. *Instead of* a second profile field for quick or split, which would need one.
2. **Order Push, Climb, Pull, Carry** keeps the two leg-heavy days apart. Pull and Carry both tire the grip, so Carry leads with the box pick-up and the front-hug carry, and the suitcase carry is last with 2 sets.
3. **Leg press on Climb**, although it isn't an everyday move. With a sore back or a knee in knee mode the step-up and get-up both become the same squat to bench. The leg press, leg curl and band side walk keep the day at five moves then.
4. **`family` on a package** (`"full_body"` or `"functional"`), with `way` (`"quick"` or `"split"`). The picker groups by it, and `easingIn` counts the finished sessions of the whole family plus merged packages. Only `functional` and `functional_split` have `easeInDays`, so Full body is unaffected.
5. **Names on Today don't change:** "Functional" and "Functional split", like "Full body" and "Full body split". The words Quick and Split are only on the card.
6. **The card's buttons** say "2-3 days/week"; "2-3 days a week" breaks over two lines at 390 px, so the photo is 80 px wide and the line never wraps. Screen readers hear "Functional, Quick, 2-3 days a week". `aria-pressed` marks the one followed.
7. **A split day fits today** when at least 3 of its moves are left after the quick check. Worked out with `buildToday`, so there is no second list of rules. The suggestion is the next untrained day that fits; the day left out is switched off, not done. If no untrained day fits, a trained one that fits is suggested. A hurt hand keeps its own rule (Legs & glutes, outside the round). An open session never changes.
8. **Line after a full round:** "Every muscle trained!" stays for Full body split. Functional split and Push & Pull say "Round done!".

## Checked on a throwaway copy
Weekly sets at 4 days, whichever day the week starts on (minimum in brackets): chest 8 (6), back 9 (6), shoulders 9 (6), front thighs 8 (6), glutes 12 (6), hamstrings 9 (4), calves 4 (4), biceps 6.5 (3), triceps 7.5 (3).

| Moves left | Normal | Back hurts | Knee mode | Knee hurts today |
|---|---|---|---|---|
| Push | 5 | 4 | 5 | 5 |
| Climb | 6 | 5 | 5 | 0, so it waits |
| Pull | 5 | 4 | 5 | 5 |
| Carry | 7 | 6 | 7 | 5 |

For comparison, Legs of the full body split has 1 move left when a knee hurts today.

## Changed after the review
Claude reviewed the plan from a trainer's point of view. It found no safety blocker and kept the day order, the leg press and the 4 days.
- **Climb: seated leg curl instead of side lunge.** Step-up, side lunge and get-up are three hard one-legged moves for a beginner, and the 30-minute version was three squats.
- **Carry: incline push-up added, 2 sets.** The chest gets a second day and is no longer exactly at its minimum.

## Risks / Trade-offs
- [Calves are exactly at the minimum] → The weekly sets test covers the new package, so a later change can't drop below it unseen.
- [Each kind of move is trained hard once a week, Quick does it 2-3 times] → That is what a split is. Quick comes first on the card.
- [Four days may be much for someone with aches] → The light first weeks apply, and Quick stays the one for whoever already follows Functional.
- [A phone with an older app version doesn't know the new id] → It shows the full body recommendation until it updates, as with any new package. Nothing is lost.
- [PR 135 adds Calisthenics to the same picker, PR 134 a shield for the full body split] → Both touch `PackagePicker` or `MusclePicker`. Build this after they are merged or dropped.
