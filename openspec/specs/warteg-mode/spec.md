# warteg-mode Specification

## Purpose

TBD - created by archiving change cp05-food-catalog. Update Purpose after archive.

## Requirements

### Requirement: Packs and ticked sides
Warteg mode SHALL show ready packs and a list of warteg side dishes to tick, with running kcal, protein and price, ordering tips, and SHALL log the plate as one entry with its components.

#### Scenario: Build a plate
- **WHEN** the person ticks half rice, tempe and sayur bening and taps "Log this plate"
- **THEN** one food entry is saved with three items and the summed kcal and protein
