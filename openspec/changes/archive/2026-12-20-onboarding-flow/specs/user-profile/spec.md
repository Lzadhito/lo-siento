# Spec Delta

## MODIFIED Requirements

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
