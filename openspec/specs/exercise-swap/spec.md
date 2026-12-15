# exercise-swap Specification

## Purpose

Swap an exercise for a back-friendly replacement when a machine is missing, busy, painful or boring.

## Requirements

### Requirement: Swap with a reason
The Swap button SHALL ask for one of: not found, in use, pain, bored, and SHALL offer 2-3 back-friendly replacements with the same pattern, `found` machines first and `absent` machines never.

#### Scenario: Bored
- **WHEN** the person swaps the chest press because they're bored
- **THEN** up to 3 horizontal-push options are offered and the choice is saved as a swap with reason bored

### Requirement: In use
For "in use" the app SHALL offer either a replacement for today or "Do another exercise first", which moves this exercise after the next one.

#### Scenario: Reorder
- **WHEN** the leg press is in use and the person picks "Do another exercise first"
- **THEN** the chest press comes next and the leg press follows it

### Requirement: Permanent swap
When a machine has not been found 2 sessions in a row, the app SHALL offer a permanent swap that marks the machine `absent`. The person SHALL be able to undo it from the profile.

#### Scenario: Undo
- **WHEN** the person undoes a permanent swap
- **THEN** the original exercise is back in the plan and the machine is `unknown`

### Requirement: New exercises calibrate
A replacement SHALL start from its own tier start load (or saved load) and calibrate like any new exercise.

#### Scenario: First time
- **WHEN** a replacement is done for the first time
- **THEN** it starts at its tier start load and is in calibration
