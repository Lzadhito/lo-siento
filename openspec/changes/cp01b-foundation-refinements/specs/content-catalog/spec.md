# Spec Delta

## MODIFIED Requirements

### Requirement: Programs match the written program
Programs A and B SHALL contain the exercises, patterns and tiered starting loads in `docs/CONTENT.md`, and the session order SHALL list warm-up, core, five load exercises and cardio. Starting loads SHALL be keyed by tier (`tier_1`, `tier_2`), never by person.

#### Scenario: Session A
- **WHEN** program A is read
- **THEN** it lists leg press, machine chest press, lat pulldown, the hinge slot and farmer carry, in that order, with starting loads for `tier_1` and `tier_2`

#### Scenario: Session B
- **WHEN** program B is read
- **THEN** it lists goblet squat to bench, machine shoulder press, seated cable row, seated leg curl and suitcase carry with their starting loads

#### Scenario: Leg press loads
- **WHEN** leg press starting loads are read
- **THEN** `tier_1` is 40 kg and `tier_2` is 20 kg

## ADDED Requirements

### Requirement: Choices carry a recommendation
Every choice point in content SHALL have one recommended value, the other valid options, and a short reason, and every option SHALL come from `docs/CONTENT.md`.

#### Scenario: Recommended value is an option
- **WHEN** the content checks run
- **THEN** every recommended value is one of its own options, and a choice that breaks this fails the checks

#### Scenario: Hinge slot
- **WHEN** the Session A hinge slot is read
- **THEN** glute bridge is recommended and hip thrust is listed as another option

### Requirement: Glute bridge and hip thrust are separate exercises
The catalog SHALL hold glute bridge and hip thrust as two exercises, each with its own technique points and reason line.

#### Scenario: Two entries
- **WHEN** the exercise list is read
- **THEN** it contains both `glute_bridge` and `hip_thrust`

### Requirement: Goblet squat starts light on tier 2
The goblet squat starting load for `tier_2` SHALL recommend bodyweight and list 4 kg as another option, marked as an assumption.

#### Scenario: Tier 2 goblet squat
- **WHEN** goblet squat starting loads for `tier_2` are read
- **THEN** bodyweight is recommended, 4 kg is an option, and the entry is marked as an assumption

### Requirement: Targets say reps or seconds, and per side or hand
An exercise target SHALL be either a rep range or a number of seconds, and MAY be marked per side or per hand as data.

#### Scenario: Farmer carry
- **WHEN** farmer carry is read
- **THEN** its target is 30 seconds, marked per hand

#### Scenario: Both given
- **WHEN** a target has both reps and seconds
- **THEN** the content checks fail

### Requirement: No person names in content
Content SHALL NOT contain the names or labels of specific people.

#### Scenario: Name added
- **WHEN** a content file contains a person's name
- **THEN** the content checks fail and name the file

### Requirement: Warm-up is a choice
The 5-minute warm-up SHALL be a choice with easy bike recommended and these other options: incline walk, recumbent bike, elliptical, flat walk, arm bike, stair climber and rowing machine. Each option SHALL be flagged `knee_heavy` and `experienced_only` as data. Stair climber SHALL be `knee_heavy`, rowing machine SHALL be `experienced_only`, and the recommended option SHALL have neither flag.

#### Scenario: Recommended is safe for everyone
- **WHEN** the content checks run
- **THEN** the recommended warm-up is not `knee_heavy` and not `experienced_only`

#### Scenario: Eight options
- **WHEN** the warm-up choice is read
- **THEN** it lists eight options and easy bike is recommended

### Requirement: Tiers can grow into levels
Starting-load tiers SHALL be keyed by a tier id that is not tied to a person, and adding another tier SHALL NOT require changing the choice or target shapes.

#### Scenario: Another tier
- **WHEN** a third tier id is added to the content
- **THEN** only the tier list and the loads change, not the schemas for choices and targets
