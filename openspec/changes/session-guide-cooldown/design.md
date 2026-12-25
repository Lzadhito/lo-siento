# Design

## Context
`buildToday` (`src/features/session/plan.ts`) already fills each load from `exercise_settings.current_weight_kg`, which `finishSession` sets through `nextLoad`. Reps always start at the bottom of the target, sets come from the week, and the reason for a change is only shown once, on the finish screen. The P1 thread is changing the same card.

## Goals / Non-Goals
**Goals:** reuse the existing progression rules and stored sets; everything computed on the phone from Dexie.
**Non-Goals:** new progression numbers, automatic load rules for carries.

## Decisions

### Prefill is computed, not stored
A pure `prefill({ lastSets, load, target, plannedSets, reduced })` returns the starting reps per set and the set count, using `lastSetsFor`. No new data, so it works for history already on the phone. If there are more sets than last time, the last known reps repeat.
- Same load: reps from last time. Changed load: the bottom of the range, as RULES.md says after a step up.
- Set count: the larger of planned and last time. If low energy or heavy soreness removes a set, the planned count wins, because that is a safety rule.

### Guide compares two facts
A pure `loadGuide({ lastSets, today, reduced, ... })` compares last time's load with today's and returns a reason id; the copy sits in `safety/copy.ts` next to `loadReason`. Alternative: store the reason at finish. Rejected: another column, and wrong once the person changes the load by hand.
- Sets without reps-left (FB-033 may make it optional) never raise the load. The guide then says to tap + if it felt easy.
- Carries and the bodyweight bridge have no automatic load, so they show "Last time" and no up or down advice.

### Break rule moves to the plan
Today `finishSession` passes `daysSincePrevious` to `nextLoad`, so the first session back uses the full old load and the second is eased. The ease moves to the start of a session: `buildToday` previews it and `beginSession` saves it for every saved load older than 14 days, so it happens once and also covers exercises done later (session B). `finishSession` stops applying it. The number (`DROP_AFTER_BREAK`, 10%) doesn't change.

### Cooldown is outside the section count
It is its own step kind, left out of `countable()` and `firstOpen()`. Content lives in `sessionOrder.cooldown`. The moves get the kind `cooldown`, so swaps, focus lists and achievements never pick them up.

| Move | Position | Hold |
|---|---|---|
| Easy walk | Treadmill or around the gym | 2 minutes |
| Calf stretch | Standing, back leg straight, heel down | 15-20 s each side |
| Back of thigh | Lying, other foot on the floor | 15-20 s each side |
| Glutes | Lying, ankle over the other thigh | 15-20 s each side |

The stretches follow the [NHS routine](https://www.nhs.uk/live-well/exercise/how-to-stretch-after-exercising); it was read through a search summary, so the exact cues must be checked against the page before coding. Lying positions keep the lower back supported, and there is no toe-touch. A [2021 meta-analysis](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8133317/) does not support stretching for recovery, hence the no-claims rule.

### Weak muscles live on the session
`workout_sessions.weak_muscles text[]`, nullable, holding pattern ids (`vertical_push`), labelled through `patternFocus`. A muscle's state is its value in the latest finished session that trained it. The field is left out when empty.
`buildToday` gives marked patterns one extra set, and adds one program exercise when the recommended session lacks the pattern. An offer to switch sessions was built first and replaced: Dito wants weak muscles worked more.
Alternative: infer it from reps left. Rejected as the default: it shows a load that is too heavy, not a muscle that feels weak.

## Risks / Trade-offs
- [Sessions with marks can't sync until the column exists] → apply the migration on the live database before merging.
- [Legacy household sharing exposes whole session rows] → no policy change; the column follows the row's existing access and the friends feed uses a fixed column list.
- [Prefilled reps get confirmed without thinking] → the check is still one tap per set, and reps stay editable in the same row.
- [Clash with the P1 thread's card changes] → build after it merges.

## Migration Plan
Add the nullable column, deploy the app. Rollback: ship the previous app; the column can stay.
