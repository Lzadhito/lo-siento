# Design

## Context
`muscleRound` in `src/domain/session/session.ts` walks all trained split sessions, but keeps only the open round: finished ones are cleared. `splitRound` in `src/features/session/plan.ts` feeds it the sessions with a logged set, and maps the old Glutes day to Legs. `RewardMoment` celebrates what a phone hasn't seen yet, and `FinishMoment` has the stages hop, crown and rest.

## Goals / Non-Goals
**Goals:** everything worked out from stored sessions; one shield drawing used in all three places.
**Non-Goals:** a stored shield, a sync or a server change; a general badge system.

## Decisions
1. **`muscleRound` also returns `rounds`**: for each finished round, the sessions in it, repeats included. The open round stays `done`. One walk over the history means the picker and the shelf can't disagree. *Instead of* a table of shields, which could drift from the workouts and would need a migration.
2. **The shelf doesn't depend on the package picked now.** A new `splitShields(training)` reads the `upper_lower` package directly, so shields stay after a switch to another package. `splitRound` keeps reading the profile.
3. **One `Shield` component** (SVG): painted quarters, emblem, gold rim, and optional quarter buttons. The buttons are real `<button>`s laid over a 2 by 2 grid, so focus, `aria-pressed` and disabled work as they do now. At 270 px wide each target is about 120 px.
4. **`MusclePicker` shows the shield for the split only.** Push & Pull keeps the button grid.
5. **The finish moment gets a `shield` stage** beside `crown`, never both: a crown wins and the shield becomes a row. This keeps the longest finish at today's length.
6. **Seen mark:** the number of shields celebrated on this phone, next to `steps-seen` in `quest/seen.ts`, with the same rules: the first look and a lower count only move the mark.
7. **Painted colors** are the palette's own (`--color-primary`, `--color-accent`, `--color-secondary`, `--sticker-5`), so all five palettes and Dark work. Painted is not color alone: unpainted quarters have a faded icon, and painted ones a label "done" for screen readers.
8. **Emblems** come from Game Icons (CC BY 3.0), inlined like `BodyIcon`; Settings already credits them. There is no good back icon there (`back-pain` shows pain), so the back is our own drawing.

## Risks / Trade-offs
- [Legs rests for weeks with a sore knee, so the shield can't be finished] → It waits without a word; steps, crowns and levels go on. Letting another muscle fill the quarter would reward skipping legs for good.
- [The shield is taller than four buttons and pushes the start button down] → At most 230 px tall at 360 px width; checked by a screenshot with the start button in view.
- [One more thing on a busy finish screen] → One row, only when a quarter was painted.
- [Undo of a finished workout (FB-095) is being built at the same time] → Nothing is stored, so the shield follows by itself; a test covers it.
