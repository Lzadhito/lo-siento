# Design

## Swap sheet (FB-031)
Rendered with Solid's `Portal` into `body`, so no card, animation or transform around it can trap it again. The alternative, removing the transform from the card animation, would fix it only until the next animation.

## Reps left not answered (FB-033)
Saved as `null`. The existing rules already treat `null` carefully: the weight goes up only when every set has 2 or more reps left *and* an answer. So skipping the question can keep a weight the same but never raise it. The screen says so in a few words.

## Typed weight (FB-035)
- Accepts a comma or a dot (`7,5`), rounds to 2 decimals, up to `LOAD_MAX_KG` (500, a typo guard, assumption).
- 0 means bodyweight for dumbbell-type exercises. On a machine it is ignored.
- The card holds the weight itself as soon as it changes, and saves one at a time. Otherwise typing a weight and tapping ✓ straight away would log the old one, because the saved value comes back a moment later.
- Later steps up and down start from the typed weight.

## Muscle groups (FB-036)
- Groups are the movement patterns already used as card titles (`src/content/focus.ts`).
- Safety filters are the same for every group: today's hurt hand or sore back, knee mode, machines marked absent. When the knee check rests the legs, leg groups are not offered at all.
- The hip thrust is never offered here: it stays behind its own "ready for it" offer (CONTENT.md).
- Only groups with something to offer today are listed. The current group is always listed and selected.
- The current group keeps the limit of 3 offers; another group shows all it has (4 at most).
- A swap is stored against the program slot as before, for today only. Weight history belongs to the exercise, so it is not mixed up.

## Fewer sets (FB-034)
The set count for today stays in one place per card: the planned count plus an adjustment that can now go below zero.
