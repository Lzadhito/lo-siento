# Proposal

## Why
The app is called Side Quest, but it doesn't look like one. The icon is two letters, the quest path (`small-wins`, FB-048) is twelve plain dots, and nothing a person earns stays visible. The owner wants the look to say one thing: you are on your way to becoming the next king or queen. In pictures only; the words stay as they are.

## What Changes
1. **App icon:** an illustrated crown replaces the letters SQ.
2. **Your crown:** the avatar wears a crown that grows with counted workouts. Six crowns: leaves (1 workout step), bronze (6), silver (12), gold (24), jewels (48), royal (96). At 3 workouts a week that is the first day, then about week 2, 4, 8, 16 and 32.
3. **The road:** the twelve dots become a road to a castle. The person's own avatar walks it, treasure chests hold their treats, and the castle shows the next crown. In Dark it is night.
4. **The crowning:** when a workout earns a crown, the existing reward dialog shows it landing on the avatar. Other workouts show the avatar on the road.
5. **Achievements:** the six crowns on top (the ones ahead as shapes), and achievements sit on shields.
6. **Gold means go:** the main button turns from periwinkle to gold. The home button on inner pages becomes a small castle. Everything else keeps the current light and dark look.

## Capabilities
### New Capabilities
- `crown`: crown stages, the road picture and the crowning.
### Modified Capabilities
- `app-shell`: the app icon and the avatar's crown.

## Impact
- `src/domain/quest/`, `src/features/quest/`, `src/features/achievements/`, `src/app/` (avatar, page title, styles), `public/icons/`, `docs/RULES.md`.
- No database change: the crown is worked out from history, like the path.
- **Builds on `small-wins` (PR 74).** Only the icon can ship before it.
- Out of scope: any text change, coins or a shop, choosing king or queen, crowns on friends' avatars, the workout screen (it stays calm while you lift).
