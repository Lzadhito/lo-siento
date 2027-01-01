# Tasks

## 1. Rounds
- [ ] 1.1 Write tests first, then make `muscleRound` return its finished rounds with their sessions: repeats, any order, old Glutes day, a removed workout. Verify the unit tests pass, the existing round tests unchanged
- [ ] 1.2 Add `splitShields` (number, emblem, gold rim, first and last day, workouts, sets) for any package picked now. Verify with tests for 0, 3 and 9 rounds and after a package switch
- [ ] 1.3 Add "Shields" to `docs/RULES.md`. Verify it names the steps rule and what takes a shield back

## 2. Shield on Today
- [ ] 2.1 Build the `Shield` component with eight emblems and the back drawing, and credit the icons in `docs/CONTENT.md`. Verify in Light, Dark and all five palettes by screenshot
- [ ] 2.2 Use it in `MusclePicker` for the full body split. Verify tests for painted, highlighted, picked again and ruled out, that Push & Pull still shows two buttons, and that the start button is in view at 360 px

## 3. Finish moment
- [ ] 3.1 Add the painted row and the seen mark. Verify tests for a new muscle, a repeated muscle, and no celebration for rounds from before
- [ ] 3.2 Add the full-screen `shield` stage with skip, sound and reduced motion. Verify tests for the fourth muscle, a crown in the same workout, and a last workout that isn't a step

## 4. Shelf
- [ ] 4.1 Add the shelf under the crowns with the round's details on tap. Verify tests for shapes ahead, the gold rim, and no shelf for someone who never used the split

## 5. Whole check
- [ ] 5.1 Add an e2e test that trains all four muscles at 390 px and finds the shield on the shelf, and verify it passes offline
- [ ] 5.2 Run `bun run typecheck`, `bun run test` and `bun run build`, and report the results as they are
