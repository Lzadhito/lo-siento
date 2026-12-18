# Spec Delta

## MODIFIED Requirements

### Requirement: Share only when turned on
A share button SHALL appear only when the person has turned it on in Settings (default off). Tapping it SHALL open a story card of the session (see `story-card`) instead of sharing plain text.

#### Scenario: Default
- **WHEN** the setting is off
- **THEN** there is no share button

#### Scenario: Share a session
- **WHEN** the setting is on and the person taps Share
- **THEN** a story card of the session opens with an editable caption
