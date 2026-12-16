# Proposal: Consistency over pushing hard (FB-004)

## Why
Beginners quit when sessions feel like a test. The app already avoids judgment; it should also say out loud, at the right moments, that coming back matters more than going hard.

## What Changes
- A short "steady beats hard" line, one per day (Asia/Jakarta), on Home's Today card and on the session recap. Same line all day, a different one tomorrow; the recap shows a different line than Home on the same day.
- When a load goes up after a session, the "Next time" box adds: "Going up because you kept showing up. Keep it comfortable."
- The starting-weights picker (the start of levels, FB-003) says: "Start light. Coming back every week matters more than the weight."
- All lines pass the existing no-judgment copy test (no fail, missed, behind, days in a row).

Assumptions (Dito didn't answer): places are Home, session recap, load-up note, and the starting-weights/level picker. No notifications, no daily streaks.

## Capabilities

### New Capabilities
- `steady-reminders`: short consistency-over-intensity lines at chosen moments.

## Impact
- `src/domain/consistency/consistency.ts` (`lineOfTheDay`), `src/features/progress/copy.ts`, `src/app/screens/Home.tsx`, `src/features/session/FinishStep.tsx`, `src/features/profile/ProfileForm.tsx`.
