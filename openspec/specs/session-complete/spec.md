# session-complete Specification

## Purpose

End a session with a screenshot-friendly finish screen, shared only when turned on.

## Requirements

### Requirement: Screenshot-friendly finish
The finish screen SHALL show the session, exercises done, total sets and this week's progress, and SHALL NOT show body weight or food.

#### Scenario: Finish
- **WHEN** a session is finished
- **THEN** the screen shows exercises, sets and "2 of 3 this week" with no weight or food

### Requirement: Share only when turned on
A share button SHALL appear only when the person has turned it on in Settings (default off).

#### Scenario: Default
- **WHEN** the setting is off
- **THEN** there is no share button
