# session-plan Delta

## MODIFIED Requirements

### Requirement: Session order and content
A session SHALL start with the warm-up. After it, the person SHALL be able to do core (three exercises), the five load exercises and cardio in any order, switching section at any time. Each load exercise SHALL show its target reps or time, the sets for today, the person's current load, and its "why this exercise" line. All content SHALL come from `src/content/`.

#### Scenario: Open a session
- **WHEN** the person opens today's session
- **THEN** the warm-up comes first, and the sections follow in program order as a suggestion, each load exercise with target, load and why

#### Scenario: Jump to any section
- **WHEN** the person taps a section in the section bar, even halfway through another exercise
- **THEN** that section opens, sets already logged stay, and the unfinished one can be finished later

#### Scenario: Next goes to what's left
- **WHEN** the person finishes a section and taps next
- **THEN** the first section not done yet opens, in program order, and Finish opens once all are done

#### Scenario: Short session keeps its three
- **WHEN** the person does a ±30-minute session in another order
- **THEN** the same first three program exercises are in it, only their order changes
