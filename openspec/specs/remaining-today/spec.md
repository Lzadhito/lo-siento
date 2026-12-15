# remaining-today Specification

## Purpose

Show what's left of today's allowance and food options from the app's own list, calmly.

## Requirements

### Requirement: What's left today
The app SHALL show today's eaten and remaining kcal and protein, where today is the Asia/Jakarta calendar day, counting only entries with numbers.

#### Scenario: After lunch
- **WHEN** the allowance is 1800 kcal and 600 kcal is logged today
- **THEN** 1200 kcal left is shown

### Requirement: Options from our own list
The app SHALL suggest 3-5 items from the full catalog and my foods that fit the remaining calories, highest protein per kcal first. It SHALL NOT use AI.

#### Scenario: Room left
- **WHEN** 700 kcal are left
- **THEN** up to 5 items from the full catalog that each fit within 700 kcal are shown

### Requirement: Over the allowance is calm
When nothing fits or the allowance is used up, the app SHALL show only the lightest item and "Tomorrow is a normal day", with no red or judging words.

#### Scenario: Over
- **WHEN** logged kcal exceeds the allowance
- **THEN** the lightest item and the tomorrow line are shown
