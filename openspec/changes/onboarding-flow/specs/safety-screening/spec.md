# Spec Delta

## MODIFIED Requirements

### Requirement: First screening
Before the first session the app SHALL ask about back, knee and leg problems, and show a note that the app gives general guidance and is not medical advice. Onboarding SHALL ask this on its Back and knee check step. Answers SHALL be saved locally, and SHALL have the same effect wherever they were given. The first session SHALL ask the screening only if it has not been answered yet.

#### Scenario: New person
- **WHEN** a person opens their first session without having answered the screening
- **THEN** the screening is shown first and saved once answered

#### Scenario: Answered in onboarding
- **WHEN** a person answered the Back and knee check in onboarding and opens their first session
- **THEN** the session starts with the normal pre-session check, without the screening questions

#### Scenario: Knee problem in onboarding
- **WHEN** the person says they have knee problems on the onboarding check
- **THEN** it counts toward knee mode the same way as when answered before the first session
