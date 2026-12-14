# Spec Delta

## MODIFIED Requirements

### Requirement: First-run "Who is using this phone?"
On first launch with no profile, the app SHALL ask who is using the phone by asking for a name, and take the user through profile setup before showing any other screen. It SHALL NOT offer fixed people to pick from or prefill a name.

#### Scenario: First launch
- **WHEN** the app opens and no profile exists
- **THEN** the "Who is using this phone?" screen is shown with an empty name field and the other screens are not reachable

#### Scenario: Later launches
- **WHEN** the app opens and a profile exists
- **THEN** it opens straight into the app and does not ask again
