# Proposal: Fuel check from body weight (FB-009)

> **Needs Dito's safety sign-off before launch.** Every number here is an assumption, listed in `docs/LAUNCH.md`.

## Why
A calorie deficit is wrong for someone whose weight is already low or falling fast. Today the app keeps the deficit no matter what the scale says.

## What Changes
- Each time the food screen reads (so: every day, after every weigh-in), a fuel check looks at body weight:
  - **Low weight:** BMI of the lower of the latest weigh-in and the latest weekly average is under 18.5 (WHO adult cut-off).
  - **Fast drop:** the weekly average fell by more than 1% of body weight a week, 2 weeks in a row.
- Either one pauses the deficit for today: allowance = TDEE (same path as pregnancy). It only ever makes the plan gentler.
- The food card says "No cut for now..." and "Not sure what's right for you? A doctor can help." Never "underweight", never a BMI number, no red, no medical claims (rules 3 and 7).
- Training loads don't change (RULES.md: body weight never changes the load).

## Capabilities

### Modified Capabilities
- `daily-allowance`: adds the fuel check pause.

## Impact
- New `src/domain/body/fuel.ts` with tests; `domain/nutrition/allowance.ts` (`pauseDeficit`); `features/food/{data.ts,FoodScreen.tsx,copy.ts}`; constants `FUEL_*`.
- `docs/RULES.md` "Fuel check", `docs/LAUNCH.md` sign-off line.
