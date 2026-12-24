## MODIFIED Requirements

### Requirement: Warm-up is a choice
The warm-up SHALL be a free pick shown as tabs with one swipeable slide per option. The slide in view is the pick, and the person SHALL be able to continue on any of them. The recommended option SHALL come first with a "Recommended" label. The level SHALL NOT hide any option. An option with a form tip SHALL show it.

#### Scenario: Normal
- **WHEN** nothing hurts and knee mode is off
- **THEN** all eight options have a tab at every level, and the easy bike comes first, labelled Recommended

#### Scenario: Pick another one
- **WHEN** the person taps the rowing machine tab, or swipes to its slide
- **THEN** its tab is active and its slide shows its photo and form tip

#### Scenario: Knee mode
- **WHEN** knee mode is on
- **THEN** the stair climber is not shown and the recumbent bike is labelled Recommended

## ADDED Requirements

### Requirement: Warm-ups on a sore day
On a day when something hurts, options that strain that part SHALL be hidden: the stair climber in knee mode, options that use the hands with a hurt hand, and options that load the back with a sore back. In knee mode or with a sore back the recumbent bike SHALL be the recommended one.

#### Scenario: Sore back
- **WHEN** the quick check says the back hurts
- **THEN** the rowing machine is not shown and the recumbent bike is labelled Recommended

### Requirement: Core exercises as tabs
The core section SHALL show today's core exercises as tabs with one swipeable slide each, holding the photo and technique points. The section SHALL say that all of them are done, with the rounds and hold time.

#### Scenario: Swipe through core
- **WHEN** the person swipes to the last core exercise
- **THEN** its tab becomes the active one
