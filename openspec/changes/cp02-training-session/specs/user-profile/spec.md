## ADDED Requirements

### Requirement: Tier pick with a recommendation
The profile SHALL store a tier (a load column such as `tier_1` or `tier_2`). Setup SHALL recommend one tier, show the other valid options with a short reason, and let the user change it later. Body weight SHALL NOT change the tier or any load after the first guess.

#### Scenario: Setup
- **WHEN** the user completes profile setup
- **THEN** a recommended tier is preselected, the other tiers are visible, and the saved profile holds the chosen tier

#### Scenario: Change tier later
- **WHEN** the user changes their tier in the profile
- **THEN** exercises not yet calibrated start from the new tier; calibrated exercises keep their current load

#### Scenario: Profile saved before cp02
- **WHEN** a profile has no tier
- **THEN** the app asks for one before the first session instead of guessing
