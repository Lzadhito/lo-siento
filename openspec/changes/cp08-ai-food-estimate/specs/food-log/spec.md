# food-log Specification

## ADDED Requirements

### Requirement: Pending entries get estimated
Pending free-text entries SHALL be estimated once the phone is online and signed in; a failed estimate SHALL leave the entry pending. An estimate SHALL be correctable, which marks it corrected, and savable as my food.

#### Scenario: Back online
- **WHEN** the phone comes back online with a pending entry
- **THEN** the entry becomes an AI estimate after the sync
