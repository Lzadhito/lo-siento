# Spec Delta

## ADDED Requirements

### Requirement: Full body changes from session to session
The recommended full body session SHALL keep the muscles of A or B and SHALL use, for each, the approved back-friendly move that waited longest and fits today. An open session SHALL keep its moves until it is finished.

#### Scenario: Same muscle again
- **WHEN** the person finished A with the machine chest press, then B, and opens Today
- **THEN** the chest exercise is another move for the chest, also without signal

#### Scenario: Machine missing
- **WHEN** the move whose turn it is needs a machine marked absent
- **THEN** the next move for the same muscle takes its turn

### Requirement: Missing muscles join in
From the second week, the recommended full body session SHALL add one arm exercise and one for the muscle outside A and B that waited longest, a weak one first. It SHALL add nothing on a low-energy, very sore, sore-back or short day or when a shorter week adds sets, and no leg muscle while the knee hurts.

#### Scenario: Biceps last time
- **WHEN** the last full body session added a biceps exercise
- **THEN** the next one adds a triceps exercise and another of the remaining muscles

#### Scenario: First week
- **WHEN** the person is in the first week of training
- **THEN** the session has its five exercises
