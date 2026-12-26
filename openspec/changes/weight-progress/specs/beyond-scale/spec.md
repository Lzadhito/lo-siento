# Spec Delta

## MODIFIED Requirements

### Requirement: Load chart
Profile SHALL show a chart of the heaviest set per day for a chosen exercise, with kg on the axis and dates below, and picking a day SHALL show that day's sets. A page SHALL list every exercise with logged sets; opening one SHALL show its first, last and best weight, the chart, and every workout, newest first. An exercise that never had a weight SHALL show its best reps, or seconds for a carry. A lighter day SHALL NOT be commented on.

#### Scenario: Leg press
- **WHEN** the leg press was done at 40, 42.5 and 45 kg
- **THEN** the chart shows a rising line with those points

#### Scenario: One workout
- **WHEN** an exercise was done once
- **THEN** the chart shows one dot with its date

#### Scenario: Without weight
- **WHEN** the glute bridge was done for 12 and later 15 reps without weight
- **THEN** its chart goes from 12 to 15 reps
