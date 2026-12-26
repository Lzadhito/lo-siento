# Spec Delta

## MODIFIED Requirements

### Requirement: Swap with a reason
The Swap button SHALL ask for one of: not found, in use, pain, bored, and SHALL offer every replacement with the same pattern that fits today, `found` machines first and `absent` machines never.

#### Scenario: Bored
- **WHEN** the person swaps the chest press because they're bored
- **THEN** the other horizontal-push options are offered, the barbell bench press among them, and the choice is saved as a swap with reason bored
