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
When a person who is not signed in turns reminders on during onboarding, the app SHALL save the wish and chosen hour on the phone, and SHALL turn reminders on right after their first sign-in, asking the phone for notification permission then. It SHALL send nothing before that.

#### Scenario: Guest picks 7 PM
- **WHEN** a guest turns reminders on at 19:00 in onboarding and later signs in
- **THEN** after sign-in the app asks for notification permission and, if allowed, reminders are on at 19:00

#### Scenario: Permission refused
- **WHEN** the phone refuses notification permission after sign-in
- **THEN** reminders stay off and Settings explains how to turn them on, with no blame
