## MODIFIED Requirements

### Requirement: Opt-in only
Every notification SHALL be off until the person turns it on, in Settings or in onboarding. Both places SHALL explain when the phone can't show notifications (on iPhone: add to Home Screen first) and when an account is needed.

#### Scenario: Fresh account
- **WHEN** a person signs in for the first time without having turned reminders on
- **THEN** no reminder or partner push is sent to them

#### Scenario: Skipped in onboarding
- **WHEN** the person leaves the reminder off
- **THEN** reminders stay off until turned on in Settings
