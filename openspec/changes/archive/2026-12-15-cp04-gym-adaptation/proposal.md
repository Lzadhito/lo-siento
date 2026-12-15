# Proposal: CP04 Gym adaptation (23-24 Dec, after launch)

## Why
Problems P21-P23, P30, P31: machines missing or busy, pain, boredom. Without swaps a missing machine ends the session.

## What Changes
- **F07** Machine recognition on the exercise screen: "Found it" / "Can't find it" / "I see a different machine". Statuses `unknown`, `found`, `not_found_yet`, `absent` (shared by the household). No AI. Own machine photos wait for Storage in CP07.
- **F08** Swap button with 4 reasons: not found, in use (swap today, or do another exercise first), pain, bored. Offers 2-3 back-friendly replacements, `found` machines first, `absent` machines never. Not found 2 sessions in a row offers a permanent swap (`absent`), undoable from the profile.
- **F10** Knee mode: the 0-10 check from CP02 now also limits swap offers to knee-friendly options while knee mode is on.
- **F03** Exercise gallery: "See other angles" opens a swipeable gallery with start and end slots (placeholders until CP09).
- **Replacement list** (`src/content/replacements.ts`): 12 new back-friendly exercises plus swaps between existing program exercises. **Needs Dito's review** (ROADMAP M3, CLAUDE.md rule 5): the table is in design.md; the PR is the review.

## Capabilities

### New Capabilities
- `machine-status`: found / not found / different machine, shared statuses.
- `exercise-swap`: reasons, offers, reorder, permanent swap and undo.
- `knee-mode`: swap offers respect knee mode.
- `exercise-gallery`: swipeable media slots.

### Modified Capabilities
- `session-plan`: today's items reflect swaps, permanent swaps and reorder; "try finding it again" tag.

## Impact
- `src/content/replacements.ts`, `src/content/machines.ts`, `ReplacementSchema` gains `replaces`, `why`, `start_load`.
- `src/domain/replacement`, `src/features/session`, `Swap` gains `permanent`.
- Starting loads for new exercises are assumptions in content, flagged for Dito.
