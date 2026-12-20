# user-profile Specification

## Purpose
A per-person profile on each phone, with the fields later calorie and load rules need. Privacy defaults to hidden from the start.

## Requirements

### Requirement: First-run "Who is using this phone?"
On first launch with no profile, the app SHALL take the person through onboarding (see the `onboarding` capability), which asks for a name on its own step and collects the other profile fields one step at a time, before showing any other screen. It SHALL NOT offer fixed people to pick from or prefill a name. The one-page profile form SHALL only be used to edit an existing profile.

#### Scenario: First launch
- **WHEN** the app opens and no profile exists
- **THEN** onboarding starts, its Name step has an empty name field, and the other screens are not reachable

#### Scenario: Later launches
- **WHEN** the app opens and a profile exists
- **THEN** it opens straight into the app and does not ask again

#### Scenario: Edit uses the form
- **WHEN** the person opens Profile
- **THEN** the one-page form shows their saved answers

### Requirement: Required profile fields
The profile SHALL collect sex, birth year, height, weight and sessions per week, and SHALL NOT be saved until all of them are valid. Display name and activity factor are also stored, with activity factor defaulting to 1.375.

#### Scenario: Missing field
- **WHEN** the user tries to save with any required field empty
- **THEN** the profile is not saved and the missing field is pointed out in plain language

#### Scenario: Valid profile
- **WHEN** the user saves with every required field valid
- **THEN** the profile is saved on the phone and the app opens

### Requirement: Birth year is required and real
Birth year SHALL be entered by the user and SHALL be a plausible adult birth year. The app SHALL NOT guess or default an age.

#### Scenario: No birth year
- **WHEN** the birth year is left empty
- **THEN** the profile cannot be saved

#### Scenario: Implausible birth year
- **WHEN** the birth year is in the future or would make the user under 18 or over 100
- **THEN** the profile cannot be saved and the reason is shown

### Requirement: Pregnant or breastfeeding flag
The profile SHALL offer a pregnant-or-breastfeeding flag only when sex is female, defaulting to off.

#### Scenario: Female profile
- **WHEN** sex is set to female
- **THEN** the pregnant-or-breastfeeding option is shown

#### Scenario: Male profile
- **WHEN** sex is set to male
- **THEN** the option is not shown and the stored value is off

### Requirement: Hidden from partner by default
A new profile SHALL have sharing with the partner turned off.

#### Scenario: New profile
- **WHEN** a profile is created
- **THEN** its share-with-partner setting is off

### Requirement: Profile can be edited
The user SHALL be able to change profile fields later, with the same validation as at setup.

#### Scenario: Update weight
- **WHEN** the user changes their weight and saves
- **THEN** the new value is stored and shown, and the other fields are unchanged

### Requirement: Profile works offline and stays on the phone
Creating and editing the profile SHALL work with no network, and in this checkpoint SHALL send nothing off the phone.

#### Scenario: Setup with no signal
- **WHEN** the network is off and the user completes setup
- **THEN** the profile is saved and still present after a reload

### Requirement: Tier pick with a recommendation
The profile SHALL store a level (Just starting, Getting steady, Going strong) and the tier (load column such as `tier_1` or `tier_2`) that the level picks. Setup SHALL recommend one level, show the others with a short reason, and let the user change it later. A level SHALL change only the starting load and first-week sets (and the rowing warm-up at Going strong), never the exercises. Body weight SHALL NOT change the level, tier or any load after the first guess.

#### Scenario: Setup
- **WHEN** the user completes profile setup
- **THEN** a recommended level is preselected, the other levels are visible, and the saved profile holds the chosen level and its tier

#### Scenario: Change tier later
- **WHEN** the user changes their level (and so their tier) in the profile
- **THEN** exercises not yet calibrated start from the new level's tier; calibrated exercises keep their current load

#### Scenario: Profile saved before levels
- **WHEN** a profile has a tier but no level
- **THEN** the app reads `tier_1` as Getting steady and `tier_2` as Just starting

#### Scenario: Profile saved before cp02
- **WHEN** a profile has no tier
- **THEN** the app asks for a level before the first session instead of guessing

#### Scenario: Going strong
- **WHEN** the level is Going strong
- **THEN** the first week has 3 sets instead of 2 and the rowing warm-up is offered; the exercises are the same as at every other level
