# session-plan Delta

## MODIFIED Requirements

### Requirement: Session order and content
A session SHALL start with the warm-up and core (three exercises) and end with cardio. The five load exercises SHALL be suggested in program order, and the person SHALL be able to do them in any order: before each load exercise (while 2 or more are left), a "What's next?" screen lets them pick any load exercise not yet done, and the others keep their order. Each load exercise SHALL show its target reps or time, the sets for today, the person's current load, and its "why this exercise" line. All content SHALL come from `src/content/`.

#### Scenario: Open a session
- **WHEN** the person opens today's session
- **THEN** the steps appear as warm-up, core, the load exercises in program order, cardio, each with target, load and why

#### Scenario: Pick the next one
- **WHEN** core is done, or a load exercise is done and 2 or more are left
- **THEN** a "What's next?" screen lists the load exercises left with the program's next one suggested, the tapped one opens next, and warm-up, core and cardio don't move

#### Scenario: Short session keeps its three
- **WHEN** the person reorders a ±30-minute session
- **THEN** the same first three program exercises are in it, only their order changes
