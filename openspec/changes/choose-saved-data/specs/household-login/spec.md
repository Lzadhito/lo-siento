## ADDED Requirements

### Requirement: Phone data and account data are never mixed without asking
When someone signs in with logged data on the phone and the account already has a profile, the app SHALL leave both untouched until the person picks which to use.

#### Scenario: Both have data
- **WHEN** a guest with logged workouts signs in to an account that already has a profile
- **THEN** nothing is sent, mixed or removed until they pick

#### Scenario: Use account data
- **WHEN** they pick the account's data
- **THEN** the account opens as it was, and the guest data is removed from the phone

#### Scenario: Use phone data
- **WHEN** they pick the phone's data
- **THEN** it replaces the account's personal data on every phone, and friends and sharing switches stay as they were

#### Scenario: New account
- **WHEN** a guest signs in to an account without a profile
- **THEN** the phone's data moves into the account without a question

#### Scenario: Only setup answers on the phone
- **WHEN** a guest who logged nothing signs in to an account that has a profile
- **THEN** the account opens without a question

#### Scenario: No signal
- **WHEN** the account's data can't be read
- **THEN** the app keeps working on the phone's data and asks later
