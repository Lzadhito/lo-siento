# ai-estimate Specification

## Purpose

Estimate calories and protein from free-text food input on the server, with a range, so logging stays quick without making up numbers.

## Requirements

### Requirement: Server-only estimate
The estimate SHALL be made only by the `estimate-food` Edge Function, which checks login, enforces a daily per-person limit, sends only the food text and the reference list to the model, asks for JSON matching a schema and re-validates the answer with Zod. The model key SHALL stay a server secret.

#### Scenario: Not signed in
- **WHEN** the function is called without a login
- **THEN** it answers 401 and calls no model

#### Scenario: Limit reached
- **WHEN** a person has used today's calls
- **THEN** the function answers 429 and the entry stays pending

### Requirement: Components, estimate and range
An estimated entry SHALL show its components, the estimate and the range.

#### Scenario: Estimated
- **WHEN** "nasi uduk telur balado" is estimated
- **THEN** the entry shows about 490 kcal (400 to 600) and its two components

### Requirement: 20-food test
A script SHALL run 20 foods with known values through the model and report the difference per item and the median; pass is a median difference of 25% or less.

#### Scenario: Run
- **WHEN** the script runs with known values filled in
- **THEN** it prints each difference and PASS or NOT YET
