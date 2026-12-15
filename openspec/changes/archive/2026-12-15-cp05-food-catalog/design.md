# Design

## Context
cp03 added 14 starter foods (all unverified), the food log and "rest of today". cp02 stores sets per session, so performance trends can be derived.

## Goals / Non-Goals
**Goals:** ~30 foods people actually buy; warteg plate in a few taps; home menu guide; a gentle low-energy alarm. All offline.
**Non-Goals:** verified sources (CP10), editable prices (open question), per-person portions on home menus with numbers, AI.

## Decisions
1. **Sources.** No source could be checked from here (TKPI has no fetchable table). Every item keeps `source: null, verified: false` and shows "estimate". This follows rule 7: no number is presented as checked. Item list for Dito's check is in the PR.
2. **Packs and plates are lists of food ids.** Totals (kcal, protein, price) are summed by a pure function; nothing is stored. A logged plate is one `food_logs` row with `items` = each component, source `catalog`.
3. **Home menus carry no numbers.** They are dishes + portion guidance (plate guide), so nothing new needs a source.
4. **Low-energy alarm (pure function).** For each finished session, per exercise: a drop is a lower weight than its previous occurrence, or the same weight with fewer best reps. "Down 2 sessions in a row" = each of the last 2 finished sessions has at least one drop. Food: 3 Jakarta days before today; if no entries in those days → `ask`; else average kcal of days with entries < 80% of allowance → `eat_or_rest`. Threshold 80% is an assumption in constants.
5. **Where it shows.** A soft card on Home with 3 cheap pre-training ideas (banana, boiled egg, bread). Info colour, never red. Dismiss for today (kept in screen state).

## Risks / Trade-offs
- Estimates can be off → labels + CP10 check.
- Session drop logic also catches planned decreases (pain, weak) → the card only suggests; wording is a question, not a verdict.

## Open Questions
- Should prices be editable per person (needs a small table)? Left for Dito.
