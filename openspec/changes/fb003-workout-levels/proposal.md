# Proposal: Workout levels (FB-003)

## Why
"Starting weights" only says lighter or heavier. A level is easier to pick and leaves room to grow, without ever changing the back-friendly exercise list.

## What Changes
- The profile's "Starting weights" picker becomes "Level" with three options: **Just starting**, **Getting steady**, **Going strong**.
- A level changes the starting load (tier) and first-week sets, and Going strong shows the rowing warm-up (CONTENT.md said it waits for the level picker). It never changes exercises (rule 5).
- Recommendation keeps today's tier recommendation (male: Getting steady, female: Just starting).
- Older profiles read their level from their tier. New `profiles.level` column (migration).

Assumptions (Dito didn't answer): the three names; the mapping table in RULES.md "Levels"; Going strong = 3 sets from week one + rowing warm-up.

## Capabilities

### Modified Capabilities
- `user-profile`: tier pick becomes a level pick.

## Impact
- New `src/domain/profile/level.ts`; `domain/week/week.ts` (`baseSets` level arg), `domain/session/session.ts` (`warmupChoices` experienced arg), `features/session/plan.ts`, profile schema and form, Home copy.
- `supabase/migrations/20270101000100_profile_level.sql`; docs RULES, CONTENT, DATA_MODEL.
