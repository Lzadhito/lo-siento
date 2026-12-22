# Spec Delta

## Purpose
Show today's plan on one page, with the quick check first so the workout below already fits how the person feels.

## ADDED Requirements

### Requirement: Page order
The Today page SHALL show the quick check first, then the workout, then the optional everyday questions.

#### Scenario: Before a session
- **WHEN** the person opens Today with no open session
- **THEN** the three cards appear in that order

### Requirement: The quick check changes the workout live
Each quick check answer SHALL update the workout card before the session starts: the exercises, the number of sets, the reason, and which session picks are available. Removing the answer SHALL restore the person's own pick.

#### Scenario: Knee hurts
- **WHEN** the person taps "Knee hurts"
- **THEN** leg exercises leave the workout and Legs & glutes can't be picked

#### Scenario: Hand hurts with Upper body picked
- **WHEN** Upper body is picked and the person taps "Hand or wrist hurts"
- **THEN** the workout becomes Legs & glutes, and Upper body and Chest can't be picked

#### Scenario: Knee and hand
- **WHEN** both are tapped
- **THEN** the workout becomes Core

#### Scenario: Low energy
- **WHEN** the person taps "Low energy or poor sleep"
- **THEN** the workout shows one set fewer

### Requirement: A sore back takes load off the spine
When "Back hurts" is selected, the session SHALL leave out every exercise flagged `loads_back`, using an approved stand-in for the same slot when one exists, SHALL NOT offer such an exercise as a swap, and SHALL NOT raise any weight after that session.

#### Scenario: Cable row
- **WHEN** the back hurts and the plan has the seated cable row
- **THEN** it becomes the chest-supported dumbbell row
