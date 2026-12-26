# Spec Delta

## ADDED Requirements

### Requirement: Weight on every exercise
Every weighted exercise SHALL have a kg field on each set. Moves done without weight SHALL start at "Body", and the app SHALL NOT add weight to the glute bridge or the bar row by itself.

#### Scenario: Bridge with a dumbbell
- **WHEN** the person types 10 on a glute bridge set and checks it
- **THEN** the set is saved as 10 kg
