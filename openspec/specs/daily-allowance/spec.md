# daily-allowance Specification

## Purpose

Compute each person's daily calorie and protein allowance from their profile and weekly weight trend.

## Requirements

### Requirement: Allowance from the profile
The app SHALL compute daily calories as Mifflin-St Jeor BMR (male `10w + 6.25h - 5a + 5`, female `10w + 6.25h - 5a - 161`) times the activity factor, minus the deficit, never below the floor for the person's sex, and protein as grams per kg of the weight in use. Age SHALL come from the birth year.

#### Scenario: Typical male profile
- **WHEN** a male profile is 76 kg, 167 cm, 36 years old, activity factor 1.375
- **THEN** the allowance is TDEE minus 400 kcal and protein is 1.4 g per kg

#### Scenario: Floor
- **WHEN** TDEE minus the deficit is below the floor (male 1500, female 1200)
- **THEN** the allowance is the floor

### Requirement: No deficit when pregnant or breastfeeding
When the profile is marked pregnant or breastfeeding, the allowance SHALL equal TDEE with no deficit and the app SHALL suggest asking a doctor.

#### Scenario: Pregnant
- **WHEN** the profile has the pregnant/breastfeeding flag on
- **THEN** the allowance shows TDEE and a note to check with a doctor

### Requirement: Weight in use follows the weekly trend
The weight used SHALL start at the profile weight and change only when a weekly average differs from it by 2 kg or more.

#### Scenario: Small change
- **WHEN** the latest weekly average is 1.5 kg below the weight in use
- **THEN** the allowance does not change

### Requirement: Shown as an estimate
The allowance SHALL always be labelled as an estimate, not medical advice.

#### Scenario: Food screen
- **WHEN** the person opens the food screen
- **THEN** the allowance shows with the estimate note
