# Design

## Context
`splitRound` in `src/features/session/plan.ts` and `muscleRound` in `src/domain/session/session.ts` give rounds only to packages with `muscles`, and forget finished ones. Every other package uses `nextInPackage`: the day after the last. Full body is A and B, with no `focus` on the session. My plan (`customPackage`) reads its days from the profile, where they can change. `RewardMoment` celebrates what a phone hasn't seen yet; `FinishMoment` has the stages hop, crown and rest.

## Goals / Non-Goals
**Goals:** one rule for all packages, worked out from stored sessions; one shield drawing used in all three places.
**Non-Goals:** a stored shield, a sync or a server change; a general badge system.

## Decisions
1. **`parts` is content.** Each package lists 3 or 4 parts: a short label, an icon, and the session ids that paint it. Push & Pull lists Push twice. Full body and My plan list four parts that any of their sessions paint. A new package is one more list. *Instead of* deriving parts from the days, which gives Full body 2 and My plan 1 to 6, and would redraw old My plan shields whenever the plan is edited.
2. **A pure `paint(parts, sessions)`** in `src/domain/session/` walks the finished sessions with a logged set and returns the open shield and every finished one with its sessions, repeats included. A session paints the first unpainted part that lists its id.
3. **Retired and merged ids are listed on the part:** the old Glutes day on Legs, the three Gentle strength days on the Functional days, and both Calisthenics levels on the same parts.
4. **The shelf reads all packages**, not only the one picked now, and numbers the shields by finish time.
5. **What is suggested.** Packages with set days and no rounds yet (Functional, Calisthenics, Aesthetics) move from `nextInPackage` to the round rule of `muscleRound`: the next day after the last one that isn't done. Done in order, the suggestion is the same as today. The full body split and Push & Pull keep their rule.
6. **The shorter week stays as it is:** it still changes the suggestion for every package except those with rounds today. So its check must keep asking for `muscles`, not for a shield.
7. **One `Shield` component** (SVG) with a 3-part and a 4-part layout: painted parts, emblem, gold rim, and optional buttons. The buttons are real `<button>`s laid over the parts, so focus, `aria-pressed` and disabled work as now. At 210 px wide each target is about 95 px. It replaces the grid in `MusclePicker`.
8. **The finish moment gets a `shield` stage** beside `crown`, never both: a crown wins and the shield becomes a row. This keeps the longest finish at today's length.
9. **Seen mark:** the number of shields celebrated on this phone, next to `steps-seen` in `quest/seen.ts`, with the same rules: the first look and a lower count only move the mark.
10. **Painted colors** are the palette's own (`--color-primary`, `--color-accent`, `--color-secondary`, `--sticker-5`), so all five palettes and Dark work. Painted is not color alone: unpainted parts have a faded icon, and painted ones a label "done" for screen readers.
11. **Icons and emblems** come from Game Icons (CC BY 3.0), inlined like `BodyIcon`; Settings already credits them. Their back icon shows pain, so the back is our own drawing. Full body and My plan show the numbers 1 to 4.

## Risks / Trade-offs
- [Legs rests for weeks with a sore knee, so a split shield can't be finished] → It waits without a word; steps, crowns and levels go on. Letting another day fill the part would reward skipping legs for good.
- [The shorter week recommends Upper body or Legs & glutes, which paint nothing] → The app can't tell later why such a day was done without storing it. The workout still gives its step.
- [Push picked twice in a row: the next suggested Push may paint nothing] → Rare, and alternating push and pull is the better training advice.
- [Free order in Functional or Calisthenics lets someone repeat a day] → Every one of those days trains the whole body, so the order matters little. The suggestion stays in front.
- [The shield is taller than the buttons, and new for most packages, so the start button moves down] → At most 230 px tall at 360 px width; checked by a screenshot with the start button in view.
- [Old workouts give shields nobody saw happen] → They are on the shelf without a celebration.
- [PR 141 adds rules for days that don't fit today] → Built after it, on top of those rules.
