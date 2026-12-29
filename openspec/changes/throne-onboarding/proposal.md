# Proposal

## Why
FB-076: "lets redesign the onboarding so it have the vibe of a journey to become a king/queen/reach the throne". Home already has a road to a castle and crowns to earn (FB-054). Onboarding is still a plain form, so the story starts one screen too late.

## What Changes
- The page becomes a road. It starts under a far castle, passes four stops and ends in the throne room.
- The stops group today's questions: **Who goes there?** (nickname, birth year, avatar), **Fit your armor** (height, weight, sex), **Plan your route** (training days, level, back and knee), **Pack your bag** (reminder, treat).
- The person's avatar stands at the first stop that isn't finished. A finished stop gets a gold flag.
- The throne is empty, with a crown above it and "First crown: 1 workout". No crown is given here.
- The title becomes "Your throne is waiting".
- Dark mode shows the same road at night, like the road on Home.

## What stays
- One page, one button, the same questions, checks and hints (FB-058). Nothing new to answer.
- Answers saved as they are typed, offline. The button opens Home directly.
- King or queen is never asked, and never guessed from sex (road-to-the-crown D4).

## Capabilities
### Modified Capabilities
- `onboarding`: the page is drawn as a road with four stops.

## Impact
- `OnboardingScreen.tsx`, its copy, a new `Journey.tsx` for the drawings, `styles.css`, and a small pure function for the stops in `src/domain/onboarding/`. The castle and tree drawings are shared with `features/quest/Road.tsx`.
- No database change and no new images to download. The page gets longer because of the pictures.
- Out of scope: Home, the crown rules, sounds.
