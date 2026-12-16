# Proposal: Optional week plan (FB-006)

## Why
Schedules change every week. Picking the days you mean to go, right when the week starts, helps people who are inconsistent without forcing a fixed calendar.

## What Changes
- Home gets a small "Plan your week? (optional)" card. Tap it to pick days (Mon to Sun chips), change any time, tap Done.
- With a plan, the card shows the planned days from today on, and "Today's on your plan" on a planned day.
- No reminders, no "missed" wording, nothing about past planned days. A session on an unplanned day counts the same (RULES.md "Complete week" unchanged).
- New table `week_plans` (Dexie v3 + Supabase migration). Owner only: the partner never sees it, even while sharing is on (rule 1). RLS test added.

Assumption (Dito didn't answer): kept as its own small card instead of folding into F34. It is the "Monday target" half of F34; the Sunday promise/comeback card stays post-launch.

## Capabilities

### New Capabilities
- `week-plan`: optional per-week day picks.

## Impact
- `src/domain/week/plan.ts`, `src/features/progress/{WeekPlanCard.tsx,weekPlan.ts,copy.ts}`, `src/app/screens/Home.tsx`.
- `src/data/{types,db,sync}.ts`, `supabase/migrations/20270101000000_week_plans.sql`, `supabase/tests/rls.sql`.
- `docs/DATA_MODEL.md`, `docs/PRD_LANJUTAN.md` (F34 note).
