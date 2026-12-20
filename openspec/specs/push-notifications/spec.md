# push-notifications Specification

## Purpose

TBD - created by archiving change fb007-fb008-push-notifications. Update Purpose after archive.

## Requirements

### Requirement: Opt-in only
Every notification SHALL be off until the person turns it on, in Settings or on the onboarding Reminders step. Both places SHALL explain when the phone can't show notifications (on iPhone: add to Home Screen first) and when an account is needed.

#### Scenario: Fresh account
- **WHEN** a person signs in for the first time without having turned reminders on
- **THEN** no reminder or partner push is sent to them

#### Scenario: Skipped in onboarding
- **WHEN** the person skips the Reminders step
- **THEN** reminders stay off until turned on in Settings

### Requirement: Workout reminder on planned days
A reminder SHALL be sent only at the person's chosen hour (Asia/Jakarta), only on a day in their week plan, and only if they have not started a session that day. The copy SHALL never guilt.

#### Scenario: Planned day, not started
- **WHEN** reminders are on, today is in the week plan, it is the chosen hour and no session started today
- **THEN** the phone gets "Gym day on your plan"

#### Scenario: Not planned or already started
- **WHEN** today is not in the plan, or a session already started today
- **THEN** no reminder is sent

### Requirement: Partner push needs both sides
A "partner is working out" push SHALL be sent only when the sender turned on telling their partner and shares with their partner, the receiver turned on hearing it, both are in the same household, and the session is the sender's and just started. This SHALL be enforced in the database, and the push SHALL carry only the sender's name.

#### Scenario: Both opted in
- **WHEN** both people opted in, the sender shares, and the sender starts a session
- **THEN** the partner's phone gets "<name> is working out"

#### Scenario: One side off
- **WHEN** either person has it off, or the sender stopped sharing
- **THEN** no push is sent

### Requirement: Reminder wish kept until sign-in
When a person turns reminders on during onboarding, the app SHALL save the wish and chosen hour on the phone. Once signed in, Home SHALL offer to turn them on with one tap, which asks the phone for notification permission. Nothing SHALL be sent before that.

#### Scenario: Guest picks 7 PM
- **WHEN** a guest turns reminders on at 19:00 in onboarding and later signs in
- **THEN** after sign-in Home offers reminders at 19:00, and one tap asks for permission and, if allowed, turns them on

#### Scenario: Permission refused
- **WHEN** the phone refuses notification permission after sign-in
- **THEN** reminders stay off and Settings explains how to turn them on, with no blame

### Requirement: Friend push needs both sides
A "friend is working out" push SHALL be sent only when the sender turned on "Tell my friends when I start" and shares with friends, the receiver turned on "Friends' starts and pokes", they are active friends, and the session is the sender's and just started. A poke push SHALL be sent only when the receiver turned on "Friends' starts and pokes". This SHALL be enforced in the database, and a push SHALL carry only the sender's name and, for a poke, its fixed line.

#### Scenario: Both opted in
- **WHEN** both friends opted in, the sender shares with friends, and the sender starts a session
- **THEN** the friend's phone gets "<name> is working out"

#### Scenario: Not friends anymore
- **WHEN** they unfriended, or either side has it off
- **THEN** no push is sent
