# Spec Delta

## Purpose
Let people train their calves, with or without a machine.

## ADDED Requirements

### Requirement: Calf raise in Legs & glutes
The Legs & glutes session SHALL include the standing calf raise, with 10 to 12 reps and no added weight by default.

#### Scenario: Pick Legs & glutes offline
- **WHEN** the phone has no signal and the person picks Legs & glutes and starts
- **THEN** the session has a card titled Calves with the standing calf raise

### Requirement: Calves in Swap
Swap SHALL offer a "Calves" muscle group with every calf move that fits today.

#### Scenario: Swap to a machine
- **WHEN** the person swaps the standing calf raise for the seated calf raise
- **THEN** the sets start at that move's own weight

### Requirement: Calves on sore days
Calf moves SHALL rest when the knee check stops leg training. The dumbbell calf raise SHALL NOT be offered on a sore back or hurt hand day.

#### Scenario: Knee hurts
- **WHEN** the knee hurts and the person opens Swap
- **THEN** the Calves group is not offered

### Requirement: Weak calves get more work
When calves are marked as still weak, the next recommended session SHALL add the standing calf raise, on the same safe days as other weak muscles.

#### Scenario: Marked weak
- **WHEN** the person marks calves as weak and opens the next recommended session on a normal day
- **THEN** the standing calf raise is added with one extra set
