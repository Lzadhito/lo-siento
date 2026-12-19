## Why
cp11 gamification, first version. Dito asked to see the rewards screen filled in. Achievements give a small, kind "you did it" without streaks or XP.

## What Changes
- 15 achievements in three groups (Training, Weeks, Food), each "the nth time you did X". Pure logic in `src/domain/achievements/` with tests.
- New `/achievements` screen: count, unlocked tiles with date, tiles ahead with a progress bar. Linked from a Home card and the avatar menu.
- Reward moment: a celebration dialog when something new unlocks, showing the person's own F22 reward if one matches (with "Claimed"). Waits while a session is open; shows right after finishing.
- Out of scope (later cp11 parts): XP/levels (still open for Dito), pull-up challenge (needs CONTENT.md first), sharing achievements.

## Impact
- No new table, no migration, no RLS change: achievements are worked out on the phone from the person's own rows, so they stay private and work offline. "Already celebrated" ids live in localStorage per profile.
- On the first look on a phone, existing history counts as already celebrated, so nothing floods in at once.
