# daily-allowance Delta

## ADDED Requirements

### Requirement: Fuel check pauses the deficit
The allowance SHALL have no deficit (kcal = TDEE) on any day the fuel check fires: when the BMI of the lower of the latest weigh-in and the latest weekly average is under 18.5, or when the weekly average fell by more than 1% of body weight per week for 2 weeks in a row. The app SHALL NOT show a weight label, a BMI value or red for this, SHALL NOT make medical claims, and SHALL NOT change training loads because of it.

#### Scenario: Low weigh-in
- **WHEN** the person logs a weight that puts them under the low-weight line
- **THEN** today's allowance equals their TDEE and the food card says there's no cut for now, with no label or number

#### Scenario: Fast drop
- **WHEN** the weekly average fell more than 1% a week for two weeks in a row
- **THEN** today's allowance equals their TDEE and the food card says the weight has been coming down quicker than planned

#### Scenario: Normal weight, gentle trend
- **WHEN** neither condition holds
- **THEN** the allowance keeps its usual deficit and no fuel note shows
