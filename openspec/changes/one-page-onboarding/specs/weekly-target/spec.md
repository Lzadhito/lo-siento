## ADDED Requirements

### Requirement: One start card
Home SHALL show this week's count, the start button and the 30-minute version in one card. Before the first session the card SHALL also say that it is ready and how to start. While a gym session or a walk is running, the card SHALL offer only to resume it.

#### Scenario: New person
- **WHEN** a person with a goal of 2 opens Home for the first time
- **THEN** one card shows "0 of 2 this week", the start button and the 30-minute version

#### Scenario: Unfinished session
- **WHEN** a gym session is unfinished
- **THEN** the card offers Resume and no 30-minute version
