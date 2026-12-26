# Spec Delta

## ADDED Requirements

### Requirement: Friend's profile
A friend's name on the Friends page SHALL open their profile. It SHALL show progress only while that friend has "Friends can see my progress" on, and body weight only while "Body weight too" is also on. Both SHALL be off by default and enforced in the database. The answer SHALL NOT be saved on the phone. Weekly targets, incomplete weeks, food, waist, pain and notes SHALL never be part of it.

#### Scenario: Off
- **WHEN** B opens A's profile and A shares nothing
- **THEN** B sees A's name and that A keeps their progress private

#### Scenario: Progress without body weight
- **WHEN** A turns on progress only
- **THEN** B sees A's workouts so far and lifting charts, and no body weight

#### Scenario: Turned off again
- **WHEN** A turns progress off
- **THEN** body weight goes off with it, and B sees nothing the next time they open the page

#### Scenario: Unfriended
- **WHEN** A and B are no longer friends
- **THEN** B can't open A's profile, whatever A shares
