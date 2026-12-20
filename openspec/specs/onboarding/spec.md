# onboarding Specification

## Purpose

Takes a new person from "Get started" to a ready-to-train Home in short, one-question screens, so a stranger understands the app and has everything set before their first session.

## Requirements

### Requirement: Onboarding before anything else
When the phone has no finished onboarding, the app SHALL show onboarding when an app screen is opened and SHALL NOT let the person reach app screens, except signing in from the Welcome step. Public pages owned by other capabilities (the landing page, privacy, login) stay reachable. Once onboarding is finished, the app SHALL open straight into Home and SHALL NOT show onboarding again.

#### Scenario: New phone
- **WHEN** the app opens on a phone with no profile
- **THEN** the Welcome step is shown and Home, Food, Profile and Settings are not reachable

#### Scenario: Finished
- **WHEN** onboarding was finished earlier and the app opens
- **THEN** Home is shown

#### Scenario: Profile from an older build
- **WHEN** the phone has a valid profile saved before onboarding existed
- **THEN** onboarding is treated as finished and Home is shown

### Requirement: Steps in a fixed order
Onboarding SHALL show these steps in order, one per screen: Welcome, Name, Sex, Birth year, Height and weight, Back and knee check, Your week, Level, Reminders, Done. Each step SHALL show progress and, after Welcome, a Back control that keeps the answers given.

#### Scenario: Go back
- **WHEN** the person is on the Birth year step and taps Back
- **THEN** the Sex step is shown with the earlier answer still picked

### Requirement: Validation per step
A step SHALL NOT move on until its answer is valid, using the same rules as the profile, and SHALL say what is wrong in plain words next to the field. Only the Reminders step SHALL be skippable.

#### Scenario: Under 18
- **WHEN** the person enters a birth year that makes them 16 and taps Next
- **THEN** the step stays and says why

#### Scenario: Skip reminders
- **WHEN** the person taps Skip on the Reminders step
- **THEN** the Done step is shown and reminders stay off

### Requirement: Why we ask
The Sex, Birth year, and Height and weight steps SHALL each say in one short line what the answer is used for.

#### Scenario: Height and weight
- **WHEN** the Height and weight step is shown
- **THEN** a line says the numbers set the daily calorie and protein target

### Requirement: Pregnant or breastfeeding on the Sex step
The Sex step SHALL show the pregnant-or-breastfeeding toggle only when Female is picked, off by default.

#### Scenario: Female picked
- **WHEN** the person picks Female
- **THEN** the toggle appears, off

### Requirement: Your week sets sessions and this week's plan
The Your week step SHALL let the person tap the days (Monday to Sunday) they mean to train, at least one. The number of days SHALL become sessions per week, and the days SHALL become this week's plan.

#### Scenario: Three days
- **WHEN** the person taps Monday, Wednesday and Saturday and taps Next
- **THEN** sessions per week is 3 and the Home week plan shows those days

### Requirement: Level with a recommendation
The Level step SHALL preselect the recommended level for the picked sex, show the others with their short reason, and show the steady-beats-hard reminder above them.

#### Scenario: Recommended
- **WHEN** the Level step opens after Female was picked
- **THEN** the recommended level is already picked and the person can pick another

### Requirement: Saved as you go, offline
Each answer SHALL be saved on the phone when the person moves to the next step, with no network needed. Reopening the app before finishing SHALL resume at the step where the person left.

#### Scenario: Closed halfway
- **WHEN** the person closes the app on the Your week step with the network off and opens it again
- **THEN** the Your week step is shown and earlier answers are kept

### Requirement: Done leads to the first session
The Done step SHALL save the profile and lead to Home, where a card points to the first session.

#### Scenario: Finish
- **WHEN** the person taps the button on the Done step
- **THEN** Home is shown with a card that starts the first session

### Requirement: No partner step
Onboarding SHALL NOT ask about a partner, a household or sharing. A new profile's sharing SHALL stay off.

#### Scenario: Full run
- **WHEN** a person goes through every step
- **THEN** no step mentions a partner or sharing, and sharing is off

### Requirement: Guest use with sign-in later
Onboarding and the app SHALL work fully without an account. The Welcome step SHALL offer a small "Have an account? Sign in" link. For a person not signed in, the app SHALL offer sign-in on the session recap ("Save your progress", until signed in or closed once) and where free-text food would get an AI estimate, and SHALL never block other features behind it.

#### Scenario: Guest finishes first session
- **WHEN** a person who is not signed in finishes their first session
- **THEN** the recap offers "Save your progress" with Google sign-in, and closing it changes nothing else

#### Scenario: Guest logs food without numbers
- **WHEN** a person who is not signed in looks at the free-text food entry
- **THEN** the app says estimates need an account and offers sign-in, and the entry still saves without numbers

#### Scenario: Sign in from Welcome
- **WHEN** a person taps "Have an account? Sign in" on Welcome
- **THEN** the sign-in flow opens instead of the next onboarding step

### Requirement: Mobile, one-handed
Every step SHALL fit 360 to 430 px wide with no sideways scroll, with the main button within thumb reach at the bottom.

#### Scenario: Small phone
- **WHEN** any step is shown at 360 px wide
- **THEN** nothing scrolls sideways and the Next button is visible without scrolling
