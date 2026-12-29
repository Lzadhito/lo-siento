## ADDED Requirements

### Requirement: Choice with a preview
The login screen SHALL show the account's data and the phone's data side by side or stacked, each with nickname, avatar, number of workouts, date of the last one, days with food and latest weight. A choice that removes data SHALL need a second tap that names what is removed.

#### Scenario: Preview
- **WHEN** the choice opens
- **THEN** both sets show their own numbers

#### Scenario: Second tap
- **WHEN** the person picks a set and the other one would be removed
- **THEN** the screen says what is removed, and nothing happens until they confirm
