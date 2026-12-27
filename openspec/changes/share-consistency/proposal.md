# Proposal

## Why
FB-067: a chart of one exercise says little to anyone else. How often someone shows up, and what it adds up to, is worth sharing.

## What Changes
- The picture shows workouts, a square per day, and up to three numbers: weeks in a row, time moving, kg lifted.
- The person picks the days: all time (default), this month, or two dates.
- The exercise and body weight charts leave the picture. They stay on Profile.

## Capabilities
### Modified Capabilities
- `progress-share`: what the picture shows. It comes from `weight-progress`, so archive that change first.

## Impact
- New `src/domain/consistency/shareSummary.ts`; `ShareProgress.tsx` and `shareCard.ts` in `src/features/progress`.
- No migration. Everything is made on the phone, offline.
