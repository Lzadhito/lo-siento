# summary Specification

## Purpose

Summarize a person's own training, food and body data for them, and only for them.

## Requirements

### Requirement: Own-data summary
A Summary section SHALL show the person's own metrics from PRD_DETAIL: complete weeks, weight and waist trend, days with food logged per week, share of free-text entries, share of AI results corrected, sessions finished, swap reasons, machines found, back/knee complaints, heavy soreness.

#### Scenario: Open summary
- **WHEN** the person opens Progress
- **THEN** the summary lists those numbers computed from their own data only
