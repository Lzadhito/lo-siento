# Proposal

## Why
FB-073: "Full body should be changed from one session to anohter, fulfilling missing muscle, and trying different variant of workout if the same muscle". Full body is the same two lists (A and B) in turn, and nine muscle groups are in neither.

## What Changes
- Each slot of A and B has two or three back-friendly moves for its muscle. The one that waited longest is next.
- From the second week, two more exercises for muscles A and B miss: one for the arms, one for the rest.
- The Full body package card says "New mix each time" instead of "2 sessions".

## Out of scope
- Focus sessions, packages and the shorter week's halves: their lists stay fixed.
- New exercises: every move was already in `docs/CONTENT.md`.

## Capabilities
### Modified Capabilities
- `session-plan`: what a full body session contains.

## Impact
- `src/content/variants.ts`, `src/domain/session/variety.ts`, `src/features/session/plan.ts`, docs. No migration: the mix is read from logged sets.
