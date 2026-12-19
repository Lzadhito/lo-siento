# Tasks

## 1. Content
- [ ] 1.1 Add `src/content/focus-sessions.ts` with the five lists from design.md, using only existing ids
- [ ] 1.2 Catalog tests: every id exists, is back-friendly, no exercise outside CONTENT.md
- [ ] 1.3 Add "Focus sessions" section to `docs/CONTENT.md`; add the Chest and Core assumptions to `docs/LAUNCH.md`

## 2. Domain (tests first)
- [ ] 2.1 `nextTemplate` ignores finished sessions with a focus (test: A, then Legs, gives B)
- [ ] 2.2 `focusChoices(knee)`: list of choices, Legs & glutes disabled on stop-legs (test)

## 3. Data
- [ ] 3.1 `WorkoutSession.focus` in types and Dexie (new version, old rows null)
- [ ] 3.2 Supabase migration adding nullable `focus` to `workout_sessions`; sync maps it; RLS test unchanged
- [ ] 3.3 `startSession` saves the focus

## 4. Plan and UI
- [ ] 4.1 `buildToday` takes a focus and builds items from the focus list (sets, loads, swaps, knee skip, short version unchanged)
- [ ] 4.2 /today picker (daisyUI radio cards), brief follows the choice, Start passes the focus
- [ ] 4.3 SessionScreen reads focus from the open session or the query
- [ ] 4.4 Recap, share text, partner feed and calendar labels use the focus name
- [ ] 4.5 Component test: pick Core, start, session shows the Core list; resume keeps it

## 5. Check
- [ ] 5.1 Screenshots at 390 px (picker, Legs disabled in knee mode, a focus session)
- [ ] 5.2 Run typecheck, test, build (and e2e)
