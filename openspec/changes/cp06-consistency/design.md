# Design

## Context
`domain/week` has the Monday-Sunday Jakarta week. `workout_sessions` has `variant` (full/short). `rewards` and `checkins` tables exist, unused. Profile has `sessions_per_week`.

## Goals / Non-Goals
**Goals:** complete weeks as the main number; flexible days; short version; rewards the person writes; progress that isn't the scale; a finish screen worth a screenshot. Calm copy, tested for banned words.
**Non-Goals:** partner views and reactions (CP07), monthly photos (later), fixed workout days (FB-006), reminders by notification (FB-007).

## Decisions
1. **Complete week (derived).** A session counts when finished with at least 1 logged set of a load exercise (RULES.md assumption). A week is complete when counted sessions ≥ the profile's target. Short sessions count.
2. **Week streak, not daily.** Consecutive complete weeks ending at the latest complete week; the current week never breaks it while it's still going. Shown as "3 weeks in a row", never as a loss.
3. **Short version.** `domain/session/shortVariant`: warm-up 3 minutes, core, first 3 non-skipped weighted exercises, no cardio. The session row stores `variant: "short"`. Started from Home ("Short on time? 30-minute version") via `/session?short=1`.
4. **After a week below target.** If last week had fewer sessions than the target and there is earlier history, Home puts the short version first with "New week. A 30-minute session is a great start." No "missed".
5. **Map.** Last 12 weeks as a row of cells: filled (complete), half-tone (some sessions), plain (none). No red anywhere.
6. **Rewards.** Rows in `rewards`: `milestone_type` (`weeks` | `sessions`), `milestone_value`, `text`, `shared` (default false), `claimed_at`. Defaults 4, 8, 12 weeks are suggested with empty text; nothing is saved until the person writes something. Food words (makan, food, ice cream, cake, pizza, dessert, martabak, boba...) show a gentle line.
7. **Baseline.** `checkins` row with `answers: { child, sleep, back, stairs }` on a 1-5 scale. First check-in is the baseline; later ones show the change in words ("easier than at the start").
8. **Load chart.** Inline SVG line of the best set weight per finished session for one exercise; picker for exercises with history. No chart library.
9. **Share button.** Profile gets `share_button?: boolean` (default off, set in Settings). Share uses the Web Share API with text only.
10. **Summary.** Pure functions over the person's own rows; AI-corrected % reads 0 until CP08.

## Risks / Trade-offs
- Many small screens → one Progress tab (`/progress`) holding map, rewards, baseline, load chart and summary.
- Food-word detection is a word list → only adds a gentle line, never blocks.

## Open Questions
- Should "complete" need a minimum session length? Kept to RULES.md's assumption.
