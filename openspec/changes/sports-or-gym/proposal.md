# Proposal

## Why
FB-077: "this app should never be exclusive for the gym guys, does on onboarding should add the option if the user want to have side quest in some sports (multiple) or gym or both. And their selection should affect the homepage". Sports can be logged since FB-056 and count the same as the gym, but Home still opens on a gym session.

## What Changes
- **Onboarding**, stop 3 "Plan your route" starts with **Your side quests**: Gym, plus 16 sports, walks and classes the app already knows. Pick as many as you like, at least one.
- "Your level" sets gym weights, so it only shows when Gym is picked. Without it the recommended level is saved, ready for later.
- **Home**, the "This week" card follows the picks:
  - Gym only: as today.
  - Gym and sports: Start gym session, the 30-minute version, then a button per sport.
  - Sports only: a button per sport and no gym buttons. One sport gets one big "Log padel" button.
  - "Something else" opens Today with everything.
- A sport button opens Today on that sport (`/today?do=padel`, which exists). Today's activity row lists the picks first, and without Gym it opens on the first pick.
- The light strength offer on "Your path" only shows when Gym is picked.
- The Home tab icon becomes a flag instead of a dumbbell. The app description says gym, sports and food.
- The picks can be changed in Profile.

## What stays
- Every workout counts the same toward the week, the path and the crowns.
- Back and knee problems are asked of everyone, so a later gym session is safe.
- People from before this change have no picks and see Home as it is today until they pick in Profile.
- The order of the cards on Home.

## Capabilities
### Modified Capabilities
- `onboarding`, `user-profile`, `today-page`

## Impact
- New column `profiles.side_quests text[]`, readable by the owner only. **The migration goes on the live database before the app version ships**, otherwise sync stops for people who pick.
- No new sports, exercises or images.
