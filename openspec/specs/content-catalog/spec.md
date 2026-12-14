# content-catalog Specification

## Purpose
Static, validated content (programs, exercises, machines, replacements, foods) that ships with the app, so the app never shows malformed or invented data.

## Requirements

### Requirement: Content is validated
Every content file SHALL be checked against a schema, and invalid content SHALL fail the automated checks before it can ship.

#### Scenario: Valid content
- **WHEN** the content checks run on the shipped content
- **THEN** they pass

#### Scenario: Broken content
- **WHEN** a content entry is missing a required field or has the wrong type
- **THEN** the checks fail and name the entry and the field

### Requirement: Programs match the written program
Programs A and B SHALL contain the exercises, patterns and per-person starting loads in `docs/CONTENT.md`, and the session order SHALL list warm-up, core, five load exercises and cardio.

#### Scenario: Session A
- **WHEN** program A is read
- **THEN** it lists leg press, machine chest press, lat pulldown, glute bridge to hip thrust and farmer carry with the starting loads for Dito and for his wife

#### Scenario: Session B
- **WHEN** program B is read
- **THEN** it lists goblet squat to bench, machine shoulder press, seated cable row, seated leg curl and suitcase carry with their starting loads

### Requirement: Only listed exercises exist
The catalog SHALL contain no exercise beyond those in `docs/CONTENT.md`, and SHALL contain none from its "not allowed in the first 4 weeks" list.

#### Scenario: Unknown exercise
- **WHEN** an exercise not in `docs/CONTENT.md` is added to the content
- **THEN** the content checks fail

### Requirement: Foods carry a source or an estimate flag
Every food SHALL have a source, and a food with no source SHALL be marked unverified. No food SHALL be added with an invented number marked as verified.

#### Scenario: Food without source
- **WHEN** a food has no source and is not marked unverified
- **THEN** the content checks fail

#### Scenario: Empty catalog
- **WHEN** no foods are shipped yet
- **THEN** the content checks still pass and the food list is empty

### Requirement: Content works offline
All content SHALL be available with no network after the first visit.

#### Scenario: Read content offline
- **WHEN** the network is off after a first visit
- **THEN** programs, exercises and machines load normally
