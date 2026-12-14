# Spec Delta

## Purpose

Holds the training program as validated content with recommended picks, so users get safe defaults and a few valid choices without free-form input.

## ADDED Requirements

### Requirement: Content is validated at build time
Program and exercise content SHALL be checked against a schema, and the build and test commands SHALL fail on invalid content.

#### Scenario: Malformed entry
- **WHEN** an exercise is missing a required field
- **THEN** the content test fails and names the entry

### Requirement: Only allowed exercises
Content SHALL contain only exercises listed in `docs/CONTENT.md`, and SHALL fail validation otherwise.

#### Scenario: Unlisted exercise
- **WHEN** an exercise outside the allowed list is added
- **THEN** the content test fails

#### Scenario: Banned movements
- **WHEN** content includes a movement from the "not allowed in the first 4 weeks" list
- **THEN** the content test fails

### Requirement: Sessions A and B are complete
Session A and Session B SHALL each list five load exercises in order, with pattern, target, technique points and a one-line reason, plus the shared warm-up, McGill Big 3 core moves and cardio step.

#### Scenario: Session A
- **WHEN** Session A is read
- **THEN** it lists leg press, chest press, lat pulldown, the hinge slot and farmer carry, in that order

#### Scenario: Session B
- **WHEN** Session B is read
- **THEN** it lists goblet squat, shoulder press, cable row, leg curl and suitcase carry, in that order

### Requirement: Targets are reps or seconds
Each exercise target SHALL be either a rep range or a duration in seconds, and MAY be marked per side or per hand.

#### Scenario: Carry exercise
- **WHEN** farmer carry is read
- **THEN** its target is 3 sets of 30 seconds, marked per hand

### Requirement: Choices come with a recommendation
Every choice point SHALL have one recommended value, the other valid options, and a short reason, and all options SHALL come from `docs/CONTENT.md`.

#### Scenario: Hinge slot
- **WHEN** the Session A hinge slot is read
- **THEN** glute bridge is recommended and hip thrust is listed as an option, as two separate exercises

#### Scenario: Recommendation is an option
- **WHEN** content is validated
- **THEN** every recommended value is one of its own options

### Requirement: Starting loads use tiers
Starting loads SHALL be keyed by tier, not by person, and no content SHALL contain a person's name.

#### Scenario: Leg press
- **WHEN** leg press starting loads are read
- **THEN** they are given for `tier_1` and `tier_2` as 40 kg and 20 kg

#### Scenario: Goblet squat in tier 2
- **WHEN** goblet squat starting loads for `tier_2` are read
- **THEN** bodyweight is recommended, 4 kg is an option, and the choice is marked as an assumption
