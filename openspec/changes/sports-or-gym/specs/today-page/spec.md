## ADDED Requirements

### Requirement: Home and Today follow the side quests
Home SHALL offer a way to start each picked side quest, and SHALL NOT offer gym sessions to a person who picked only sports. Today SHALL list the picks first and SHALL still offer every activity.

#### Scenario: Sports only
- **WHEN** a person with only Padel opens Home
- **THEN** the main button logs padel, and no gym session or 30-minute version is offered

#### Scenario: Both
- **WHEN** a person with Gym and Running opens Home
- **THEN** the "This week" card has a row with both, and one main button that follows the chosen one

#### Scenario: An open gym session
- **WHEN** a gym session is unfinished
- **THEN** Home offers to resume it, whatever the picks are
