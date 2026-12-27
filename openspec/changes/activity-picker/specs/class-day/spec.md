# Spec Delta

## MODIFIED Requirements

### Requirement: Log a class
Today SHALL have an activity picker on top that starts on Workout and offers sports (Padel, Tennis, Badminton, Running, Swimming, Football, Basketball), classes (Muay Thai, Boxing, Yoga, Pilates, Spin, HIIT, Dance) and Other with a short name. Picking one SHALL show, in place of the workout, its duration (30, 45, 60, 90 min or a number from 10 to 240), effort (Easy, Solid, Hard) and body parts worked (Legs, Upper body, Core, Full body; preset per activity). Saving SHALL log it for today, work offline and store a `class_logs` row. The Home calendar SHALL offer the same form for today or yesterday.

#### Scenario: Default
- **WHEN** the person opens Today
- **THEN** Workout is picked and the gym session shows as before

#### Scenario: Muay Thai tonight
- **WHEN** the person picks Muay Thai, 60 min, Hard, Full body and taps Save with no signal
- **THEN** the class is saved on the phone, Home shows today as done, and it syncs later

#### Scenario: Last type remembered
- **WHEN** the person opens the form from the Home calendar after logging Muay Thai before
- **THEN** Muay Thai is already selected

#### Scenario: Padel tonight
- **WHEN** the person picks Padel, 90 min, Solid and taps Save with no signal
- **THEN** it is saved on the phone, Home shows today as done, and it syncs later

#### Scenario: Unfinished gym session
- **WHEN** a gym session is open
- **THEN** the picker is hidden and Today resumes that session
