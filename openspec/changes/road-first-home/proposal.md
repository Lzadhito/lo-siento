# Proposal

## Why
FB-078: "do you think we need to redesign the homepage with current onboarding theme?" Onboarding is now a road to the throne (FB-076), but Home opened on a calendar. The road was the last card, and the start button sat behind the bottom bar on a 390 x 844 phone. The drawing was approved on 29 Dec ("Love it! Lets complete it, buld it, merge it").

## What Changes
- Home opens on the road, edge to edge, with sky behind the title and tabs. The avatar on it is bigger.
- The start card stands on the grass right under it: this week's count, "Step 7 of 12", the next stop, then the start buttons. "Your path" is no longer a card of its own.
- Before the first workout the card says "First crown: 1 workout", the line onboarding ends on. It replaces "Your first session is ready...".
- "Pick a treat" is a small link next to the next stop. It is hidden before the first workout.
- Friends, the calendar with the week plan, and the reminder card follow on a plain page.

## What stays
- The energy check stays above everything else, now on the sky.
- The path, crown and week rules, the buttons and where they lead, the calendar, Food.

## Impact
- Reverses the card order of FB-023 (calendar first).
- `Home.tsx`, `StartCard.tsx`, `Road.tsx`, new `HomeRoad.tsx` and `NextStop.tsx` instead of `QuestCard.tsx`, `styles.css`.
- No database change, no new images.
- Out of scope: the sports picks, their buttons and the Home tab icon (`sports-or-gym`, FB-077).
