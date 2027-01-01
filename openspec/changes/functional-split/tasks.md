# Tasks

## 1. Content
- [ ] 1.1 Open the ACSM paper and compare it with "2 days a week" and "about 10 sets". Verify by noting the page or table in `docs/LAUNCH.md`; if it says something else, stop and ask the owner
- [ ] 1.2 Add `functional_split` to `src/content/packages.ts` with `family` and `way`, and change Legs and Arms of `upper_lower`. Verify the weekly sets test passes, a new test holds Quick and Split to the guideline, and no saved id changed
- [ ] 1.3 Rename the single day `functional` to "Everyday moves", id kept. Verify the tests and e2e that pick it by name
- [ ] 1.4 Update `docs/CONTENT.md` "Packages" and "Focus sessions", and add the split to the physiotherapist line in `docs/LAUNCH.md`

## 2. Rules
- [ ] 2.1 Write tests first, then count the first 4 weeks over the whole family. Verify a switch in both directions, and that old Gentle strength workouts still count
- [ ] 2.2 Write tests first, then make a split day with fewer than 3 moves left wait. Verify Climb and Legs with a resting knee, only Climb left, a hurt hand unchanged, and an open session unchanged
- [ ] 2.3 Update `docs/RULES.md` "Muscle rounds" and the Functional line under "Next session"

## 3. Screens
- [ ] 3.1 Build the Quick and Split cards in `PackagePicker`. Verify tests for the marked button and switching, and a 360 px screenshot in Light and Dark with no wrapped days
- [ ] 3.2 Add the "Based on ACSM guidelines" button on top and its card. Verify it opens offline, Back closes only the card, and the link opens the paper
- [ ] 3.3 Make the line after a full round fit days that aren't muscles. Verify Full body split keeps its line

## 4. Whole check
- [ ] 4.1 Extend `e2e/packages.spec.ts`: pick Split offline, finish Push, see Climb suggested
- [ ] 4.2 Run `bun run typecheck`, `bun run test` and `bun run build`, and report the results as they are
