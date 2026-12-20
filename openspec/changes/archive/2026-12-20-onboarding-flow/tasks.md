# Tasks

## 1. Domain (tests first)

- [x] 1.1 Write tests, then `src/domain/onboarding/steps.ts`: step order, next/previous, resume step from a draft, which profile fields each step validates, and skippable only for Reminders. Verify with `pnpm test src/domain/onboarding`.
- [x] 1.2 Write tests, then a pure function that turns a finished draft into profile values, screening flags, week days and the pending reminder (days count = sessions per week). Verify with unit tests.

## 2. Draft storage

- [x] 2.1 Read, save and clear the onboarding draft in localStorage. Verify that a unit test survives a reload, and that a corrupt draft falls back to Welcome.

## 3. Stepper UI

- [x] 3.1 Rewrite `SetupScreen` as a stepper with a daisyUI progress bar, a bottom Next button, Back, and per-step errors. Verify with a component test that walks Welcome to Done.
- [x] 3.2 Add the Name, Sex (with the pregnant toggle for Female), Birth year, and Height and weight steps, each with a "why we ask" line. Verify the validation messages in a component test.
- [x] 3.3 Back and knee check step reusing the safety copy, including not medical advice. Verify the copy test still passes.
- [x] 3.4 Your week step: day chips, at least one day. Verify that a test with 3 days gives sessions per week 3.
- [x] 3.5 Level step: recommended level preselected, plus the steady reminder. Verify with a component test.
- [x] 3.6 Reminders step: hour pick and Skip. Signed in, it uses the Settings enable flow; as a guest, it saves the pending reminder. Verify with a component test for both paths.
- [x] 3.7 Done step: save the profile, screening rows and this week's plan, clear the draft, and go Home. Verify the test sees the profile, the `hasScreening` result, and the plan in Dexie.

## 4. App wiring

- [x] 4.1 Home "First session" card when no session exists yet. Verify with a component test.
- [x] 4.2 First session skips the screening when onboarding answered it. Verify with a SessionScreen test.
- [x] 4.3 Pending reminder offered on Home after sign-in (one tap asks permission). Verify with a component test with faked push.
- [x] 4.4 Guest sign-in asks: "Save your progress" on the recap (dismissable, component test), and a sign-in line under free-text food. Verify both with component tests.
- [x] 4.5 Welcome "Have an account? Sign in" link calls the existing sign-in. Verify with a component test.
- [x] 4.6 Update the App tests and e2e flows that filled the old one-page form, using a shared "walk onboarding" helper. Verify that `pnpm e2e` passes.

## 5. Checks

- [x] 5.1 Screenshots of every step at 360 and 430 px in the Arcade light and dark themes, with no sideways scroll. Save them to `screens/onboarding/`.
- [x] 5.2 Run `typecheck`, `test` and `build`, and report the results exactly.

## Workflow follow-up

- Archive this change after its PR merges.
