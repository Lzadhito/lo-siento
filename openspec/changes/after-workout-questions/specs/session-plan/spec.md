# Spec Delta

## ADDED Requirements

### Requirement: Start on the picked body part
When a body part was picked after the last finished session, Today SHALL open with that session selected and say so in one line. The person SHALL be able to pick any other session, Recommended included. The next finished session SHALL clear it.

#### Scenario: Picked legs
- **WHEN** the person picked Legs & glutes after the last workout and opens Today
- **THEN** Legs & glutes is selected

#### Scenario: Quick check
- **WHEN** Legs & glutes was picked and "Knee hurts" is tapped
- **THEN** today becomes Upper body, as with any pick
