## MODIFIED Requirements

### Requirement: First-run "Who is using this phone?"
On first launch with no profile, the app SHALL take the person through onboarding (see the `onboarding` capability), which collects the name and the other profile fields on one page, before showing any other screen. It SHALL NOT offer fixed people to pick from or prefill a name. The profile form SHALL only be used to edit an existing profile.

#### Scenario: First launch
- **WHEN** the app opens and no profile exists
- **THEN** onboarding starts, its name field is empty, and the other screens are not reachable

#### Scenario: Later launches
- **WHEN** the app opens and a profile exists
- **THEN** it opens straight into the app and does not ask again

#### Scenario: Edit uses the form
- **WHEN** the person opens Profile
- **THEN** the profile form shows their saved answers
