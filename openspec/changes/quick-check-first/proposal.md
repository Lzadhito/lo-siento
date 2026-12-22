# Proposal

## Why
On the Today page the quick check sits under the workout and changes nothing until the session starts. It also asks follow-up questions (how bad, what kind, which hand) before you can train.

## What Changes
- Order on Today: quick check, workout, then "How do everyday things feel?" in its own card.
- The quick check is one tap per answer. The knee score, the knee signs and "Which hand?" are gone.
- Every tap updates the workout card right away: exercises, number of sets, a short reason, and which session tabs fit. A pick that doesn't fit is switched off and today's pick moves to one that does; untapping brings the person's own pick back.
- A danger sign takes the workout's place, with no Start button, until it is untapped.
- "Knee hurts" now always rests the legs today. Without the follow-ups the app can't tell mild from serious, so it takes the cautious rule (assumption, needs Dito's sign-off).
- Knee and hand together become a Core day. Before, some picks could end up with no exercises.

## Capabilities

### New Capabilities
- `today-page`: the order of the page and how the quick check changes the workout.

### Modified Capabilities
- `safety-screening`: the pre-session check has no follow-up questions.

## Impact
- UI: `TodayScreen.tsx`, `PreSessionCheck.tsx`, `DangerStop.tsx`, `ProgressCards.tsx` (Everyday strength card), session notes in `safety/copy.ts`.
- Domain: `kneeFromChip`, `focusForToday` (knee and hand together).
- Data: no migration. A knee tap is saved with score 4, a hand tap as `hand_left` and `hand_right`.
- Replaces the "Which hand?" step from `hand-rest`.
- "Back hurts" drops carries, overhead press and unsupported loading, takes supported stand-ins and holds the weights (assumption, RULES.md "Back"; Dito left the choice to Claude).
