# user-profile Delta

## MODIFIED Requirements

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
