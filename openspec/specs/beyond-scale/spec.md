# beyond-scale Specification

## Purpose

Track progress beyond the scale: baseline questions and a load chart per exercise.

## Requirements

### Requirement: Baseline questions
On first visit to Progress the person SHALL answer baseline questions (carrying a child, sleep, back, climbing stairs) on a 1-5 scale; later answers SHALL be compared with the first in words.

#### Scenario: Stairs easier
- **WHEN** the first answer for stairs was 2 and the latest is 4
- **THEN** Progress says stairs feel easier than at the start

### Requirement: Load chart
Progress SHALL show a line of the best set weight per finished session for a chosen exercise.

#### Scenario: Leg press
- **WHEN** the leg press was done at 40, 42.5 and 45 kg
- **THEN** the chart shows a rising line with those points
