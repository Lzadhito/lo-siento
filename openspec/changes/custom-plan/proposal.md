# Proposal

## Why
Dito: "add custom workout plan" (1 Jan 2027, FB-104). Packages are ready-made; someone with their own routine can't follow it in the app.

## What Changes
- The Packages sheet gets a **My plan** card. A person builds 1 to 6 days, each with 1 to 10 exercises from the app's list, in their own order.
- My plan is followed like a package: Today recommends Day 1, 2, 3, 1, and so on. Edit or leave it from the same sheet.
- Exercises that aren't back-safe are pickable and carry the "Not safe for back pain" chip. Quick check, swaps, loads and logging work as for any package.
- No new exercises, no custom names for moves or days, no set or rep editing: sets and reps come from the app's rules. (Reading of "custom workout plan"; say if you meant more.)

## Impact
- Data: one nullable column, `profiles.custom_plan` (jsonb). Owner only like `workout_package`. It must be on the live database **before** the merge.
- Content: `src/content/custom.ts`. Day ids `custom_1` to `custom_6` are saved on workouts: never rename them.
- UI: `PackagePicker.tsx`, new `CustomPlanEditor.tsx`.
