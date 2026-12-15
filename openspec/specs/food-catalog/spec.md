# food-catalog Specification

## Purpose

A browsable list of common foods with portions, calories, protein and price, marked as estimates until sourced.

## Requirements

### Requirement: Browse by place
The app SHALL list about 30 foods grouped by where they are bought (warteg, minimarket, street food, Padang, ojol, home), each with portion, kcal, protein, estimated price and a lighter version when there is one, and SHALL log an item in one tap.

#### Scenario: Minimarket
- **WHEN** the person opens the catalog and picks Minimarket
- **THEN** minimarket items show with kcal, protein and price, and tapping one logs it

### Requirement: Estimates are labelled
Every item without a checked source SHALL be `verified: false` and shown with an "estimate" label.

#### Scenario: Unverified item
- **WHEN** an item has no source
- **THEN** the label "estimate" shows next to it
