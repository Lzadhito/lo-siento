# Spec Delta

## MODIFIED Requirements

### Requirement: Walk workout
Today SHALL offer Walk, Bike and Elliptical in its activity picker, at the person's level: 15, 20, 25 or 30 minutes with 5 easy minutes at each end and a brisk part between. It SHALL run as a timer or be logged afterwards (10 to 240 minutes, today or yesterday), and SHALL work offline. Home SHALL NOT have its own walk button.

#### Scenario: First walk
- **WHEN** a new person picks Walk and starts
- **THEN** the timer shows Warm up 5, Brisk 5, Cool down 5

#### Scenario: Pick with pictures
- **WHEN** the person taps Bike in the picker
- **THEN** the picture, the timer and a log made from that page are for Bike

#### Scenario: Log it later
- **WHEN** the person logs 20 minutes with no signal
- **THEN** the walk is saved on the phone and today shows as done

#### Scenario: A forgotten timer
- **WHEN** a walk timer is still running from yesterday
- **THEN** the start button on Home leads to it, and it can be saved or left with two taps
