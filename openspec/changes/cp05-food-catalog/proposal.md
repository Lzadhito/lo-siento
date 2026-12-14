# Proposal: CP05 Food catalog (25-26 Dec, after launch)

## Why
Problems P14, P25, P26: cheap, practical food from where you actually buy it, plus a guard against low energy during the deficit.

## What Changes
- **F15** Warteg mode: ready packs, tick side dishes, ordering tips, kcal/protein/price.
- **F16** Ready-made catalog: minimarket, street food, Padang, ojol; ~30 items with lighter versions.
- **F17** Cheap home menu: plate guide + family menu.
- **F19** Low-energy alarm per `RULES.md`, with cheap pre-training food ideas. Empty food log: just ask.

## Capabilities

### New Capabilities
- `nutrition/food-catalog`
- `nutrition/warteg-mode`
- `nutrition/home-menu`
- `safety/low-energy-alarm`

### Modified Capabilities
- `nutrition/remaining-today`: options draw from the full catalog.

## Impact
- Every food item records its `source`; items without one are `verified: false`. Human verification happens in CP10.
