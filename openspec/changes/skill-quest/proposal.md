# Proposal

## Why
The road and crown reward showing up, but give nothing to want. The owner's idea (30 Dec): people get ambitious about gaining a skill they will use often in daily life.

Sketch the owner approved on 30 Dec: six screens, from picking the quest to using the skill.

## What Changes
- A person picks a real-life skill. First one: **Carry my child upstairs**. Three others show as "Later".
- 12 steps from counted workouts, with three small tests (5, 8, 10 kg in a front backpack, one flight).
- Moves that build the skill are marked on Today. The castle on Home holds the skill.
- Passing the last test unlocks it, as an achievement. Then "Used it today" counts the days it was used.

## Differences from the sketch
- The skill card sits under Home's start card, so the start button stays on the first screen.
- Test flags are on the quest's own progress bar, not on the road: the road counts all workouts, the quest only those since it was picked.
- "Level 2" is not built.

## Impact
- New capability `skill-quest`. New table `skill_quests` (owner only), in the download and account deletion.
- The migration goes on the live database **before** the app version is merged.
- Test loads and the backpack method need the owner's safety sign-off (`docs/LAUNCH.md`).
- Out of scope: more quests, level 2, reminders, coins.
