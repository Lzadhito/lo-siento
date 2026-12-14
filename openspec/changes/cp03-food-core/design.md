# Design

## Context
cp02 is archived. Dexie already has `food_logs`, `my_foods` and `body_metrics` (with outbox). `src/content/foods.ts` is empty and `FoodSchema` enforces rule 7 (no source means `verified: false`). The profile has sex, birth year, height, weight, activity factor and the pregnant/breastfeeding flag. `domain/week` has the Monday-Sunday Jakarta week.

## Goals / Non-Goals
**Goals:** allowance, food log, rest of today and weight trend, all offline and computed from Dexie; every formula from `RULES.md` as a tested pure function; logging a known food in a tap or two.
**Non-Goals:** AI estimate (cp08; free text stays `pending`), full ~30-item catalog, warteg packs, home menu, low-energy alarm (cp05), sync (cp07), portion sizes other than one portion.

## Decisions
1. **Everything is derived.** Allowance, totals, remaining and weekly averages are computed from rows on each read, never stored (DATA_MODEL: derived values are computed).
2. **Weight used for the allowance.** Start from the profile weight. Walk the weekly averages oldest to newest; when one differs from the weight in use by 2 kg or more, it becomes the weight in use. This is RULES.md "recalculate when the weekly average changes by >= 2 kg" as a pure function, so a single heavy day never moves the target.
3. **Age** = current year minus birth year (birth year is required; no guessing).
4. **Day = Asia/Jakarta calendar day**, same fixed +7 offset as the week helper.
5. **Pending entries count as unknown.** Totals add only entries with numbers and report how many are pending, so the person sees "1 entry waiting for an estimate" instead of a wrong total.
6. **Options for the rest of today** come only from our own list (catalog + my foods). Pick the ones that fit the remaining kcal, highest protein per kcal first, up to 5 (3 minimum when that many fit). If nothing fits or the day is over, show the single lightest item and "Tomorrow is a normal day."
7. **Log sources.** Catalog tap → `catalog`, my food tap → `saved` (and `use_count + 1`), typed numbers → `manual`, text only → `pending` with `source: manual`, `kcal: null`; CP08 changes it to `ai` when estimated. `items` holds `[{ ref, name, portion, kcal, protein_g }]`.
8. **Starter food list** of 12 items with rough per-portion numbers, all `source: null, verified: false`, shown with an "estimate" badge. Sources are added in CP05 and checked by Dito in CP10.
9. **Screens.** `/food` (today card, my food chips, search, free text, today's list, ideas) is a new dock tab. `/weight` is linked from the food screen. Copy is calm: no "over budget" red, no "cheat".

## Risks / Trade-offs
- Starter numbers are unsourced estimates → badge in the UI, `verified: false`, listed in the PR for Dito.
- Allowance is a formula, not advice → always shown with "Estimate, not medical advice."
- Pregnant/breastfeeding → no deficit, suggestion to ask a doctor; no protein-per-kg change (not in RULES.md).

## Open Questions
- Should protein use the weight in use (from the trend) or the profile weight? Using the weight in use for now.
