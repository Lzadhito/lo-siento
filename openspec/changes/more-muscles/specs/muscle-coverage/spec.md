# Spec Delta

## Purpose
Let people train every main muscle group, not only the big lifts.

## ADDED Requirements

### Requirement: Arms session
The session picker SHALL offer an Arms session that alternates biceps and triceps moves, and Upper body SHALL include one of each.

#### Scenario: Pick Arms offline
- **WHEN** the phone has no signal and the person picks Arms and starts
- **THEN** the session has cards titled Biceps and Triceps, each with a picture

### Requirement: Every new muscle group in Swap
Swap SHALL offer Biceps, Triceps, Side shoulders, Rear shoulders, Upper traps, Outer hips, Inner thighs and Shins, with every move that fits today.

#### Scenario: Swap to another group
- **WHEN** the person swaps an exercise for the seated lateral raise
- **THEN** the sets start at that move's own weight with 10 to 12 reps

### Requirement: New moves on sore days
Outer hip, inner thigh and shin moves SHALL rest when the knee check stops leg training. Moves that grip SHALL NOT be offered with a hurt hand, and standing or overhead loaded moves SHALL NOT be offered with a sore back.

#### Scenario: Hand hurts
- **WHEN** Arms is picked and a hand hurts
- **THEN** Legs & glutes is recommended instead

### Requirement: Weak muscles outside A and B
When one of these groups is marked as still weak, the next recommended session SHALL add its first move, on the same safe days as other weak muscles.

#### Scenario: Marked weak
- **WHEN** the person marks side shoulders as weak and opens the next recommended session on a normal day
- **THEN** the seated lateral raise is added with one extra set
