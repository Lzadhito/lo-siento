# Proposal

## Why
Some days Dito trains by joining a class (for example Muay Thai) instead of a gym session. Logging a class set by set is impossible, so today the app sees nothing: the week looks short and the calendar stays empty, which reads like a missed day (against rule 3). FB-026.

## What Changes
- A "Did a class instead?" entry on /today (and the Home calendar's day sheet) opens a short bottom sheet: **class type**, **duration**, **effort**, **body parts worked** (Legs, Upper body, Core, Full body; preset per class type, editable) and **day** (today or yesterday). About five taps, works offline.
- Class types are a fixed list with "Other" plus a short name: Muay Thai, Boxing, Yoga, Pilates, Spin, HIIT, Dance, Other. The last type used is preselected.
- A logged class **counts toward the complete week** and session achievements like a gym session **(pending Dito's card 1, recommended)**, and marks its day as done on the Home calendar with a small class icon.
- Effort is one tap: Easy, Solid, Hard **(Dito chose this, 20 Dec)**.
- The next gym session considers the class's body parts (Dito, 21 Dec): when a class in the last 2 days worked legs, /today suggests the Upper body focus; upper body suggests Legs & glutes; full body or legs + upper suggests the 30-minute version. A suggestion only: nothing is preselected and loads, sets and progression stay the same **(pending card 4, recommended)**.
- A class never moves the A/B rotation, never changes calorie targets, and is private by default like every session.
- A class can be edited or deleted from its day on the calendar.

## Capabilities

### New Capabilities
- `class-day`: logging a class as a day's workout and what the app does with it.

### Modified Capabilities
- `weekly-target`: classes count toward the week next to gym sessions.

## Impact
- Domain: `src/domain/classes/` (counting merge, body-part suggestion), with tests. `src/domain/week/calendar.ts` gets a `class` mark kind.
- Content: `src/content/class-types.ts` (names only, no exercises, so rule 5 is untouched).
- Data: new personal table `class_logs` in Dexie (new version) and Supabase (one migration, same RLS as `workout_sessions`: owner writes, partner reads only while shared, default hidden). Synced through the outbox.
- UI: `src/features/classes/` (sheet, list row), /today entry and suggestion, Home calendar mark and day sheet, achievements input.
- Not in this change: friends feed for classes, calories burned, class schedules or reminders, per-class stats.
