# Proposal

## Why
Dito has a swollen right hand. The quick check only knows knees, back and energy, so the session still asks him to grip machine handles, carry dumbbells and lean on his hands.

## What Changes
- Quick check gets a "Hand or wrist hurts" chip. Tapping it opens "Which hand?" with Left, Right, Both. The chip alone counts as both (safe reading).
- With a hurt hand, the session drops anything that grips or leans on the hands, on both sides: a hands-free stand-in for the slot when one is approved (goblet squat becomes bodyweight squat to bench), otherwise skipped. Arm bike, rower, elliptical and bird dog are hidden.
- An Upper body or Chest pick becomes Legs & glutes for today (unless the knee says stop legs).
- The session shows a calm note naming the hand and suggesting a check-up if it's swollen or getting worse.

## Capabilities

### New Capabilities
- `hand-rest`: the hurt-hand answer in the quick check and what it changes in today's session.

## Impact
- Content: optional `uses_hands` flag on exercises and replacements. No new exercises (rule 5).
- Domain: `handRest`, `handsFree`, `handAreas`, `handStatusFrom` in `src/domain/safety/`, `focusForToday` takes the hand.
- UI: `PreSessionCheck.tsx`, `SessionScreen.tsx` note, `TodayScreen.tsx`.
- Data: two new `pain_checks.area` values (`hand_left`, `hand_right`). The column is free text, so no migration and no RLS change.
- Docs: RULES.md "Hands", LAUNCH.md assumption line.
