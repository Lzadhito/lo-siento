# Proposal

## Why
FB-058: onboarding feels too verbose. It takes 11 screens to give about ten short answers.

## What Changes
- Onboarding is one page with one button. Welcome, Next, Back, Skip and the Done screen are gone.
- Short answers sit two to a row. Training days and level are one row each.
- One line says why we ask for the numbers, instead of one per screen. The level shows only the picked one's reason.
- Answers are kept on the phone as they are typed, not per step. A half-done draft from the older version is kept.
- The button checks everything at once and goes to the first question that needs an answer.
- It opens Home directly, where the first-session card already waits.

## Capabilities
### Modified Capabilities
- `onboarding`: one page instead of steps.
- `user-profile`, `safety-screening`, `push-notifications`: wording that named a step.

## Impact
- `OnboardingScreen.tsx`, its copy and storage; `domain/onboarding/steps.ts` becomes `answers.ts`; a `short` line per level.
- Same questions, same validation, same saved data. No migration.
- Out of scope: the profile form.
