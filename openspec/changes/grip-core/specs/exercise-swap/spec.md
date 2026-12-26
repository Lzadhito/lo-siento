# Spec Delta

## MODIFIED Requirements

### Requirement: Swap with a reason
The Swap button SHALL ask for one of: not found, in use, pain, bored, and SHALL offer every replacement with the same pattern that fits the person today, `found` machines first and `absent` machines never.

#### Scenario: Bored
- **WHEN** the person swaps the farmer carry because they're bored
- **THEN** every grip and core move that fits today is offered, and the choice is saved as a swap with reason bored
