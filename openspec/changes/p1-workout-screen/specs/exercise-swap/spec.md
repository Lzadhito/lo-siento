## MODIFIED Requirements

### Requirement: Swap with a reason
The Swap button SHALL open a sheet at the bottom of the screen with the options straight away, without asking for a reason. It SHALL offer up to 3 back-friendly exercises for the same muscle group, `found` machines first and `absent` machines never. It SHALL NOT offer an exercise that is already in today's session or that today's quick check rules out.

#### Scenario: Open on a phone
- **WHEN** the person taps Swap on any exercise card, wherever the page is scrolled
- **THEN** the sheet covers the full width at the bottom of the screen

#### Scenario: Bored
- **WHEN** the person swaps the chest press because they're bored
- **THEN** "Chest" is already selected, up to 3 chest options are offered, and the choice is saved as a swap with reason bored

#### Scenario: Back to the original
- **WHEN** the person swapped the leg press and opens Swap again
- **THEN** the leg press is one of the options

## ADDED Requirements

### Requirement: Swap to another muscle group
The sheet SHALL let the person pick another muscle group and SHALL then offer that group's exercises. Only groups with something to offer today SHALL be listed. Leg groups SHALL NOT be offered while the knee check rests the legs, and the hip thrust SHALL NOT be offered.

#### Scenario: Legs to chest
- **WHEN** the person opens Swap on the leg press and picks Chest
- **THEN** chest exercises are offered, and the one picked takes the leg press's place for today with its own weight and target

#### Scenario: Knees hurt
- **WHEN** the knee check rests the legs and the person opens Swap on the chest press
- **THEN** no leg group is listed
