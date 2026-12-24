# Proposal

## Why
The quick check is nine text chips of different widths, so it takes up a lot of the Today page before the workout shows (FB-038).

## What Changes
- Every quick check answer becomes a square icon button. The icons sit side by side and wrap: five danger signs, then four body answers.
- A "What's this?" text button beside the title opens a sheet that explains each icon and, for the body answers, what it changes today.
- The line under the title names what is picked, so a wrong tap is easy to notice.
- Still one tap per answer, with no follow-up questions (FB-029). What each answer does to the workout stays the same.
- The first-time screening (existing back and knee problems) keeps its two text chips. It shows only once, and its icons would look the same as "Back hurts" and "Knee hurts".

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `today-page`: how the quick check looks and how its icons are explained.

## Impact
- UI: `PreSessionCheck.tsx`, new `CheckIcon.tsx` and `CheckLegend.tsx`, wording in `safety/copy.ts`.
- Icons are inline SVG paths from Tabler Icons (MIT) and Health Icons (CC0), so they work offline and add no dependency.
- No change to domain logic, data or migrations.
- `today-page` comes from `quick-check-first`, so that change is archived before this one.
