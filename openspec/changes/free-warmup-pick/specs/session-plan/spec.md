## MODIFIED Requirements

### Requirement: Warm-up is a choice
The warm-up SHALL be a free pick: every option valid today is shown, none is pre-selected, and the person SHALL be able to continue with or without picking. The recommended option SHALL only carry a "Recommended" label. The level SHALL NOT hide any option. An option with a form tip SHALL show it.

#### Scenario: Normal
- **WHEN** nothing hurts and knee mode is off
- **THEN** all eight options are shown at every level, the easy bike is labelled Recommended and nothing is selected

#### Scenario: Pick another one
- **WHEN** the person taps the rowing machine
- **THEN** it is selected, and its form tip is visible

#### Scenario: Continue without a pick
- **WHEN** the person taps "Done, next" with nothing selected
- **THEN** the warm-up is done and the session moves on

## ADDED Requirements

### Requirement: Warm-ups on a sore day
On a day when something hurts, options that strain that part SHALL be hidden: the stair climber in knee mode, options that use the hands with a hurt hand, and options that load the back with a sore back. In knee mode or with a sore back the recumbent bike SHALL be the recommended one.

#### Scenario: Knee mode
- **WHEN** knee mode is on
- **THEN** the stair climber is not shown and the recumbent bike is labelled Recommended

#### Scenario: Sore back
- **WHEN** the quick check says the back hurts
- **THEN** the rowing machine is not shown and the recumbent bike is labelled Recommended
