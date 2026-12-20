# Spec Delta

## Purpose

The screen where a person signs in with Google, or chooses to keep using the app without an account.

## ADDED Requirements

### Requirement: Login screen
The app SHALL have a `/login` screen, usable one-handed at 360-430 px, with a "Sign in with Google" button and a "Use without an account" link. It SHALL be reachable without a profile.

#### Scenario: Opened from the landing page
- **WHEN** a visitor with no profile taps "Sign in" on the landing page
- **THEN** the login screen opens with the Google button

#### Scenario: Skip
- **WHEN** a visitor taps "Use without an account"
- **THEN** onboarding opens and nothing is sent to the server

### Requirement: Where sign-in lands
After Google sign-in, the app SHALL open Home when the account has a profile (on the phone or restored from the server), and onboarding when it has none.

#### Scenario: Returning person on a new phone
- **WHEN** a person who already has an account signs in on a new phone
- **THEN** their data is restored and Home opens, without onboarding

#### Scenario: Brand new account
- **WHEN** a Google account with no profile anywhere signs in
- **THEN** onboarding opens, and its profile is linked to the account

### Requirement: Friendly sign-in errors
When Google sign-in comes back with an error or is cancelled, the login screen SHALL show a short message and the button again. It SHALL never show raw error text.

#### Scenario: Cancelled
- **WHEN** the person closes the Google screen without choosing an account
- **THEN** the login screen says sign-in didn't finish and offers the button again

#### Scenario: Offline
- **WHEN** the phone has no signal
- **THEN** the screen says sign-in needs signal and that the app works without it
