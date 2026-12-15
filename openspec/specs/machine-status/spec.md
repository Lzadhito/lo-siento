# machine-status Specification

## Purpose

Record whether a gym machine was found, not found, or different, so sessions adapt to the gym.

## Requirements

### Requirement: Mark a machine found or not found
The exercise screen SHALL offer "Found it" and "Can't find it" for an exercise on a machine whose status is not `found`. The status SHALL be shared by the household and saved offline.

#### Scenario: Found
- **WHEN** the person taps "Found it"
- **THEN** the machine becomes `found` and its miss count resets

#### Scenario: Can't find
- **WHEN** the person taps "Can't find it"
- **THEN** the machine becomes `not_found_yet`, its miss count goes up, and Swap opens with reason not found

### Requirement: Different machine
"I see a different machine" SHALL list machines of the same body group that can do an exercise with the same pattern, and choosing one SHALL swap today's exercise.

#### Scenario: Pick another machine
- **WHEN** the person picks the row machine instead of the cable row
- **THEN** today's exercise becomes the seated row machine
