# Spec Delta

## MODIFIED Requirements

### Requirement: Progress picture
Profile SHALL offer a picture of the person's consistency and a summary, made on the phone at story size (1080 x 1920), and pass it to the phone's share menu. Where the browser can't share a picture, it SHALL be offered as a download. The person SHALL see the picture first and choose its days: all time, this month, or two picked dates. It SHALL show the number of workouts, the days with one, and, the most complete weeks in a row (from two), the time and the kg lifted (when above zero). It SHALL hold no name, body weight, exercise or weekly target.

#### Scenario: Share
- **WHEN** the person taps "Share picture"
- **THEN** the phone's share menu opens with the picture

#### Scenario: Picked dates
- **WHEN** the person picks 2 Nov to 9 Nov
- **THEN** the picture counts only workouts on those days, both ends included

#### Scenario: Only walks
- **WHEN** the person has walked and never lifted
- **THEN** the picture has no kg lifted

#### Scenario: Nothing in the range
- **WHEN** the picked dates have no workout
- **THEN** a short line says so and there is no picture to share
