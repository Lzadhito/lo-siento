# Spec Delta

## ADDED Requirements

### Requirement: App asks for persistent storage
The app SHALL request persistent storage on first run, and SHALL keep working if the request is refused or unsupported.

#### Scenario: Request refused
- **WHEN** the browser refuses persistent storage
- **THEN** the app continues normally and shows no error or blame message

#### Scenario: Not supported
- **WHEN** the browser has no persistent storage support
- **THEN** the app starts normally

### Requirement: Updates are visible
The app SHALL tell the user when a new version is ready and SHALL reload into it only when the user agrees.

#### Scenario: New version ready
- **WHEN** a new version finishes installing in the background
- **THEN** a short prompt offers to reload and nothing reloads on its own

#### Scenario: Prompt dismissed
- **WHEN** the user dismisses the prompt
- **THEN** the current session continues on the old version
