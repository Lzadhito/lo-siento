# Spec Delta

## ADDED Requirements

### Requirement: Barbell loads
A barbell load SHALL be the total weight with the bar included, and the screen SHALL say so. One step SHALL be 2.5 kg.

#### Scenario: Step up
- **WHEN** every bench press set reaches 12 reps with 2 or more in reserve at 20 kg
- **THEN** the next session starts at 22.5 kg

### Requirement: Hip thrust takes a bar
The hip thrust SHALL start at bodyweight, and its first step up SHALL be a 10 kg bar.

#### Scenario: First bar
- **WHEN** every bodyweight hip thrust set reaches 12 reps with 2 or more in reserve
- **THEN** the next hip thrust starts at 10 kg
