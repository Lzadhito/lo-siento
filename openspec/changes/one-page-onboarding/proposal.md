# Proposal

## Why
FB-058: onboarding feels too verbose. It takes 11 screens to give about ten short answers.

## What Changes
- Onboarding is one page with one button. Welcome, Next, Back, Skip and the Done screen are gone.
- Short answers sit two to a row. Training days and level are one row each.
- One line says why we ask for the numbers, instead of one per screen. The level shows only the picked one's reason.
- Answers are kept on the phone as they are typed, not per step. A half-done draft from the older version is kept.
- The button checks everything at once and goes to the first question that needs an answer.
- "Name" becomes "Nickname", also in Profile.
- Training days are optional. Without them the goal starts at 2 a week, and Home names the next good day, then offers the days the person tends to use.
- Back and knee problems have icons.
- It opens Home directly, where the first-session card already waits.
- Home (FB-059): this week's count, the start button and the 30-minute version share one card, and the week plan is part of the calendar card.

## Capabilities
### Modified Capabilities
- `onboarding`: one page instead of steps.
- `weekly-target`: one start card.
- `week-plan`: a hint for weeks without a plan.
- `user-profile`, `safety-screening`, `push-notifications`: wording that named a step.

## Impact
- `OnboardingScreen.tsx`, its copy and storage; `domain/onboarding/steps.ts` becomes `answers.ts`; a `short` line per level.
- New `src/domain/week/routine.ts`, used by the week plan card on Home. No migration.
- Out of scope: the profile form.
