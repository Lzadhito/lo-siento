# Spec Delta

## Purpose
Give grip and core work enough variety to pick from, without loading the lower back.

## ADDED Requirements

### Requirement: Grip and core sessions
The Today page SHALL offer Grip & core (farmer carry, dead bug, dead hang, Pallof press, wrist curl) and Core (glute bridge, dead bug, Pallof press, plank, suitcase carry). Both SHALL count for the week and SHALL NOT change which of A or B is next.

#### Scenario: Pick Grip & core offline
- **WHEN** the phone has no signal and the person picks Grip & core and starts
- **THEN** the session opens with those five moves, after the usual warm-up and core

### Requirement: Holds count seconds
Carries, dead hang, plank and plate pinch SHALL be logged in seconds. The other moves SHALL be logged in reps.

#### Scenario: Swap a carry for a wrist curl
- **WHEN** the person swaps the farmer carry for the wrist curl
- **THEN** the sets ask for 10 to 12 reps

### Requirement: Hard core moves carry the back chip
The hanging knee raise and the ab wheel SHALL be offered in Swap with the "Not safe for back pain" chip, and SHALL NOT be offered on a sore back day or when pregnant or breastfeeding.

#### Scenario: Swap a carry
- **WHEN** the person opens Swap on a carry on a normal day
- **THEN** both moves can be picked and show the chip

### Requirement: Grip and core on sore days
On a sore back or hurt hand day the dead bug SHALL stand in for a carry. With a hurt hand, a Grip & core pick SHALL become Core.

#### Scenario: Hand hurts
- **WHEN** a hand hurts and the person picks Grip & core
- **THEN** a Core session starts with glute bridge, dead bug and plank
