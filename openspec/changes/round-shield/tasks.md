# Tasks

## 1. Parts and painting
- [ ] 1.1 Add `parts` to every package, Full body and My plan. Verify with a test that each has 3 or 4, and that every session id a package ever had paints exactly one kind of part
- [ ] 1.2 Write tests first, then `paint`: any order, repeats, two Push parts, any four, old Glutes and Gentle strength days, an undone workout, an edited My plan. Verify the unit tests pass
- [ ] 1.3 Add the list of all finished shields (number, package, emblem, gold rim, first and last day, workouts, sets). Verify with tests for 0, 3 and 9 shields over two packages
- [ ] 1.4 Add "Shields" to `docs/RULES.md` and the parts to `docs/CONTENT.md`. Verify every package in `packages.ts` is in the table

## 2. Shield on Today
- [ ] 2.1 Build the `Shield` component with both layouts, eight emblems, the day icons and the back drawing. Verify in Light, Dark and all five palettes by screenshot
- [ ] 2.2 Use it as the picker for packages with set days, and as progress only for Full body and My plan. Verify tests for painted, highlighted, picked again and ruled out, and that the start button is in view at 360 px
- [ ] 2.3 Let Functional, Calisthenics and Aesthetics be done in any order. Verify the suggestion is unchanged when done in order, and that the shorter-week tests pass unchanged

## 3. Finish moment
- [ ] 3.1 Add the painted row and the seen mark. Verify tests for a new part, a repeated day, and no celebration for cycles from before
- [ ] 3.2 Add the full-screen `shield` stage with skip, sound and reduced motion. Verify tests for the last part, a crown in the same workout, and a last workout that isn't a step

## 4. Shelf
- [ ] 4.1 Add the shelf under the crowns with the details on tap. Verify tests for two packages, shapes ahead, the gold rim, and no shelf for someone who only walks

## 5. Whole check
- [ ] 5.1 Add an e2e test at 390 px that finishes a three-day Functional shield and finds it on the shelf, and verify it passes offline
- [ ] 5.2 Run `bun run typecheck`, `bun run test` and `bun run build`, and report the results as they are
