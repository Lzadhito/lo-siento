# Spec Delta

## Purpose
Let the person swap the whole core section for another ready-made one.

## ADDED Requirements

### Requirement: Swap the core section
The Core card SHALL offer a Swap button until the section is done. It SHALL list the bundles that fit today, and a pick SHALL replace the whole section for that session only, also without signal.

#### Scenario: Pick the hanging bundle offline
- **WHEN** the phone has no signal and the person swaps Core for Hang + leg raise
- **THEN** the Core card shows dead hang, hanging knee raise and dead bug, and the next session starts with the default again

### Requirement: Only bundles that fit today
Moves ruled out by the quick check, knee mode or pregnancy, already in the session, or on an absent machine SHALL drop out. A bundle without its lead move or with one move left SHALL NOT be offered. A bundle with a move that isn't back-safe SHALL carry the "Not safe for back pain" chip.

#### Scenario: Sore back
- **WHEN** the person tapped "Back hurts"
- **THEN** the core section is the default and there is no Swap button on it
