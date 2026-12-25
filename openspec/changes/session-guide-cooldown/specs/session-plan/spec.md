# Spec Delta

## MODIFIED Requirements

### Requirement: Sets by week
Load exercises SHALL have 2 sets in the person's first week of training and 3 sets from the second week, with the week counted Monday to Sunday in Asia/Jakarta. When the person did more sets of an exercise last time, that exercise SHALL start with that number, unless a safety rule removes a set today.

#### Scenario: Week one
- **WHEN** the person starts a session in the same week as their first finished session or earlier
- **THEN** each load exercise shows 2 sets

#### Scenario: Later weeks
- **WHEN** the person starts a session in a later week
- **THEN** each load exercise shows 3 sets, unless a safety rule removes one

#### Scenario: Added a set last time
- **WHEN** the person did 4 sets of an exercise last time and nothing in the quick check removes a set
- **THEN** that exercise starts with 4 sets

#### Scenario: Low energy after an added set
- **WHEN** the person did 4 sets last time and reports low energy today
- **THEN** the planned count for low energy is used, not 4

#### Scenario: Stopped early last time
- **WHEN** the person did fewer sets than planned last time
- **THEN** the normal planned count is shown, with no comment about it
