# Proposal: CP05 Food catalog (25-26 Dec, after launch)

## Why
Problems P14, P25, P26: cheap, practical food from where you actually buy it, plus a guard against low energy during the deficit.

## What Changes
- **F16** Ready-made catalog: ~30 items from CONTENT.md's starter list across warteg, minimarket, street food, Padang, ojol and home, each with portion, kcal, protein, estimated price and a lighter version. Browse by place, tap to log.
- **F15** Warteg mode: the 3 starter packs, or tick side dishes to build a plate; running kcal/protein/price; ordering tips; log the plate as one entry.
- **F17** Cheap home menu: plate guide (half vegetables, a quarter protein, a quarter rice) and the 3 family menus from CONTENT.md.
- **F19** Low-energy alarm per `RULES.md` on Home: load or reps down 2 sessions in a row AND 3-day average of logged kcal < 80% of the allowance → suggest eating or resting, with cheap pre-training food ideas. Empty food log → just ask.

## Capabilities

### New Capabilities
- `food-catalog`, `warteg-mode`, `home-menu`, `low-energy-alarm`

### Modified Capabilities
- `remaining-today`: options draw from the full catalog.

## Impact
- `src/content/foods.ts` (+ packs, menus), `src/domain/nutrition/plate.ts`, `src/domain/safety/lowEnergy.ts`, `src/features/food/*`, Home.
- **No checked sources yet.** Every number is a rough estimate with `source: null, verified: false`, labelled "estimate" in the app; prices are estimates too. Dito checks sources in CP10 (ROADMAP M4).
