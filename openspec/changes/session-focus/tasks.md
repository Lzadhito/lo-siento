# Tasks

## 1. Content
- [x] 1.1 Add `src/content/focus-sessions.ts` with the five lists from design.md, using only existing ids
- [x] 1.2 Catalog tests: every id exists, is back-friendly, no exercise outside CONTENT.md
- [x] 1.3 Add "Focus sessions" section to `docs/CONTENT.md`; add the Chest and Core assumptions to `docs/LAUNCH.md`

## 2. Domain (tests first)
- [x] 2.1 `nextTemplate` ignores finished sessions with a focus (test: A, then Legs, gives B)
- [x] 2.2 `focusForToday(picked, knee)`: Legs & glutes becomes Upper body on stop-legs (test)

## 3. Data
- [x] 3.1 `WorkoutSession.focus` in types (not indexed, so no Dexie version; old rows have none)
- [x] 3.2 Supabase migration adding nullable `focus` to `workout_sessions`; sync maps it; RLS test unchanged
- [x] 3.3 `startSession` saves the focus

## 4. Plan and UI
- [x] 4.1 `buildToday` takes a focus and builds items from the focus list (sets, loads, swaps, knee skip, short version unchanged)
- [x] 4.2 /today picker (daisyUI radio cards), brief follows the choice, Start passes the focus
- [x] 4.3 SessionScreen reads focus from the open session or the query
- [x] 4.4 Session title, recap and share text use the focus name (partner feed stays A/B, see design)
- [x] 4.5 Component test: pick Core, start, session shows the Core list; resume keeps it

## 5. Check
- [x] 5.1 Screenshots at 390 px (picker, Legs disabled in knee mode, a focus session)
- [x] 5.2 Run typecheck, test, build (and e2e)
