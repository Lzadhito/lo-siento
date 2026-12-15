# weight-trend Specification

## Purpose

TBD - created by archiving change cp03-food-core. Update Purpose after archive.

## Requirements

### Requirement: Log weight and waist
The person SHALL be able to save a weight and/or waist measurement for a date, offline.

#### Scenario: Weight only
- **WHEN** the person saves 75.4 kg for today
- **THEN** it appears in this week's average

### Requirement: Weekly averages
The app SHALL show weekly (Monday-Sunday, Asia/Jakarta) averages of weight and waist and the change from the previous week with an entry, in neutral words.

#### Scenario: Two weeks
- **WHEN** last week averaged 76.0 kg and this week 75.5 kg
- **THEN** this week shows 75.5 kg and "-0.5 kg from last week"
