# FB-023: Home and Progress in one page, calendar first

## Why
Dito (18 Dec): "Merge home and progress into the same page, with calendar as the main widget of the homepage and below it the start today session button. And today session brief should be in another page." Home was getting long with the session brief, and Progress was a separate tab.

## What changes
- Home = Home + Progress. Order: low-energy card (when it shows), **calendar**, **Start today's session** button, consistency, rewards, load over time, summary.
- Calendar: daisyUI's calendar (Cally web component, rule 8), Monday first, one month, swipe through months with the arrows. A day with a finished session is a filled green day; a planned day from today on has a dashed ring; today has a navy ring. A day that went by without a session has **no mark** (rule 3). Tapping a day shows one line under it ("Session done ✓", "On your plan", "Today").
- Start button: "Start today's session" opens the brief on `/today`. With an unfinished session it reads "Resume session" and goes straight to `/session`.
- New page `/today`, top to bottom: the week plan card ("Today's on your plan"), the quick check (Everyday strength), then today's brief (Session A/B, sets, steady line, exercise list with why lines). "← Home" at the top. (Dito, 19 Dec: the plan and Everyday strength moved here from Home, and the quick check went above the brief.)
- One **Start session** button is fixed at the bottom, above the dock. It is the only submit: it saves the quick-check answers when all four are answered (otherwise the check is skipped, nothing partial is stored) and opens the session. The quick check has no Save button of its own.
- Dock goes from three tabs to two (Home, Food). `/progress` still works and lands on Home, so old links and installed shortcuts don't break.
- Offline: the calendar reads Dexie like the rest of Home; Cally is bundled and precached (rule 2).

## Impact
`src/app/screens/Home.tsx`, `src/app/router.tsx`, `src/app/Layout.tsx`, `src/app/styles.css`, new `src/features/session/TodayScreen.tsx`, `src/features/progress/CalendarCard.tsx`, `ProgressScreen.tsx` → `ProgressCards.tsx`, new pure logic `src/domain/week/calendar.ts`, tests and e2e. New dependency: `cally` (MIT, ~60 KB unpacked).
