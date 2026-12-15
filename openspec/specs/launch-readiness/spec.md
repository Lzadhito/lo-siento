# launch-readiness Specification

## Purpose

Gather the human sign-off list and one command that runs every automated check before launch.

## Requirements

### Requirement: Assumption sign-off list
Every value marked as an assumption in the app's constants SHALL appear in the launch checklist, so none is shipped without a person deciding on it.

#### Scenario: New assumption added
- **WHEN** a constant is marked ASSUMPTION in the constants file and is missing from the launch checklist
- **THEN** the unit tests fail

### Requirement: One command for all checks
The project SHALL have one command that runs typecheck, unit tests, build, the offline Playwright tests at 390 px, and the privacy (RLS) tests, and fails if any of them fails.

#### Scenario: Before deploy
- **WHEN** the command runs on the commit to deploy
- **THEN** it passes only if every check passes
