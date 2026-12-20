# Spec Delta

## MODIFIED Requirements

### Requirement: Opt-in only
Every notification SHALL be off until the person turns it on, in Settings or on the onboarding Reminders step. Both places SHALL explain when the phone can't show notifications (on iPhone: add to Home Screen first) and when an account is needed.

#### Scenario: Fresh account
- **WHEN** a person signs in for the first time without having turned reminders on
- **THEN** no reminder or partner push is sent to them

#### Scenario: Skipped in onboarding
- **WHEN** the person skips the Reminders step
- **THEN** reminders stay off until turned on in Settings

## ADDED Requirements

### Requirement: Reminder wish kept until sign-in
When a person turns reminders on during onboarding, the app SHALL save the wish and chosen hour on the phone. Once signed in, Home SHALL offer to turn them on with one tap, which asks the phone for notification permission. Nothing SHALL be sent before that.

#### Scenario: Guest picks 7 PM
- **WHEN** a guest turns reminders on at 19:00 in onboarding and later signs in
- **THEN** after sign-in Home offers reminders at 19:00, and one tap asks for permission and, if allowed, turns them on

#### Scenario: Permission refused
- **WHEN** the phone refuses notification permission after sign-in
- **THEN** reminders stay off and Settings explains how to turn them on, with no blame
