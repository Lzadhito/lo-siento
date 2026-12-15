# load-progression Specification

## Purpose
Pick the right load for the next session from what the person actually did, following docs/RULES.md.

## ADDED Requirements

### Requirement: Calibration
The first 2 sessions of each exercise SHALL start from the tier's starting load and adjust after set 1: 5+ reps in reserve goes up one step, 2-4 keeps, failing before 8 reps or broken form goes down one step.

#### Scenario: Easy first set
- **WHEN** set 1 of a new exercise has 5 or more reps in reserve
- **THEN** the load goes up one step for the next set

### Requirement: Going up
When every set reaches 12 reps with 2 or more in reserve, the next session SHALL go up one step and the target SHALL go back to 10 reps.

#### Scenario: All sets at 12
- **WHEN** a finished session has all sets at 12 reps with 2+ in reserve
- **THEN** next session shows the higher load and a target of 10

### Requirement: Going down
The load SHALL go down when: sharp pain stopped the exercise (20%, no swap yet), two sessions in a row did not reach 10 reps (10%), or the person has not trained for over 2 weeks (10%). Low energy or poor sleep SHALL keep the load and remove one set.

#### Scenario: Two weak sessions
- **WHEN** two sessions in a row do not reach 10 reps
- **THEN** the load drops 10% and the reason is shown in plain words

### Requirement: Per-person settings
Current load, calibration state and seat/pad notes SHALL be stored per person per exercise. Load history SHALL stay tied to the exercise's pattern.

#### Scenario: Seat note
- **WHEN** the person saves a seat note on an exercise
- **THEN** it appears next time they do that exercise, and is not visible to anyone else's profile

### Requirement: Explained and gentle
Every load change SHALL come with a short reason, and SHALL NOT use words like "failed" or red styling.

#### Scenario: Load goes down
- **WHEN** the load drops
- **THEN** the message frames it as adjusting, for example "Easing the weight so the form stays good"
