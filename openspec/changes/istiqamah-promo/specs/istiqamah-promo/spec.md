## ADDED Requirements

### Requirement: Istiqamah card after a workout
The done screen SHALL show the Istiqamah card only to a signed-in person with three or more counted workouts, until they close it or open Istiqamah.

#### Scenario: third workout
- **WHEN** a signed-in person finishes their third workout
- **THEN** the card shows above "Back home"

#### Scenario: closed once
- **WHEN** they tap "Not now" or "Open Istiqamah"
- **THEN** the card does not show again on that phone

#### Scenario: guest
- **WHEN** a guest finishes a workout
- **THEN** the card does not show

### Requirement: Permanent links
Settings SHALL always list Istiqamah, and the crown moment SHALL mention it in one line.

#### Scenario: new crown
- **WHEN** a crown is earned
- **THEN** one line under it links to Istiqamah
