# Design

## Context

See proposal.md (Why). Today `/setup` renders `ProfileForm` on one page, `Layout` redirects to `/setup` while no profile exists, the first-session screening lives in `PreSessionCheck` (`firstTime = !hasScreening(...)`), the week plan is saved per profile and week (`saveWeekPlan`), and reminder prefs live server-side in `notify_prefs` (needs an account). Requirements: `specs/onboarding`, plus deltas for `user-profile`, `safety-screening` and `push-notifications`.

## Goals / Non-Goals

**Goals:** one question per screen; resumable offline; reuse existing validation, screening rows and week plan; no new table or migration.

**Non-Goals:** the sign-in screen itself, sign-up and restore on a new phone (Login change); the landing page (Landing change); animations beyond the current theme.

## Decisions

1. **Draft in localStorage, profile written once at Done.**
   Answers go to a per-phone draft (`lo-siento:onboarding`, `{ step, answers }`) after each Next. At Done the app writes the profile, the screening rows, and this week's plan in one go, then clears the draft.
   - Why: `saveWeekPlan` and `savePain` need a profile id, and `Layout` already treats "has profile" as "set up". Writing the profile at the end keeps that one check true and needs no Dexie version bump.
   - Alternative: create the profile at the Name step with a `onboarded: false` flag. Rejected because half-made profiles would leak into sync, achievements and the avatar menu.
   - The achievements "seen" ids already use localStorage, so this matches an existing pattern.

2. **Step list as data, validation from `profileSchema`.**
   A small array of steps (id, fields, optional `skippable`) drives the stepper. Each step validates only its own fields by picking them from `makeProfileSchema`. The order and the "which fields are needed" logic is a pure function in `src/domain/onboarding/` with unit tests (next step, previous step, resume step from a draft).

3. **One route, step in state, not in the URL.**
   `/setup` stays the only route. Back is an in-app button. This keeps `Layout`'s redirect simple, and a browser Back press cannot jump out of onboarding into screens that need a profile.
   - Alternative: `/setup/:step`. Rejected: needs guards per step and deep links into the middle make no sense.

4. **Screening reuse.**
   The Back and knee check step shows the same questions and the not-medical-advice copy from `features/safety/copy`. At Done it writes the same `savePain` rows that `PreSessionCheck` writes on its first run (`screening`, plus `back`/`knee` when ticked). `hasScreening` then turns off the first-time part of `PreSessionCheck` with no change there.

5. **Your week = sessions per week + this week's plan.**
   The day count becomes `sessions_per_week`. The days are saved with `saveWeekPlan` for the current Jakarta week. Next week starts empty, as today, and the person can re-plan from Home.

6. **Reminders for guests.**
   The step always keeps the wish and hour on the phone (`lo-siento:pending-reminder`), signed in or not. Once signed in, Home shows a small card ("You asked for reminders at 18:00. Turn them on?"). Its button asks for notification permission, saves `notify_prefs`, then clears the wish. "Not now" clears it too.
   - Why a card, not an automatic prompt right after sign-in: iPhone only shows the permission prompt after a tap, and a surprise prompt is easy to refuse forever.
   - Hours use the existing `REMIND_HOURS`.

7. **Sign-in asks for guests.**
   The "Save your progress" card on the session recap and the sign-in line under free-text food only call the existing `signIn()` (the AI estimate runs on its own when signed in, so there is no button to tap). The Login change owns what the sign-in screen looks like. A dismissed "Save your progress" card stays dismissed (localStorage flag).

8. **UI pieces from daisyUI.**
   `steps` or `progress` for progress, `btn btn-lg` pinned to the bottom for Next, `join` buttons or toggle chips for days, and the existing level radio cards. No custom components.

## Risks / Trade-offs

- [Draft lost if the browser clears storage mid-onboarding] → the person starts again. That's acceptable for a 1-2 minute flow.
- [Old e2e and unit tests fill the one-page setup form] → update them to walk the steps with a shared test helper.
- [Ten screens feel long] → each screen is one tap or one field, Welcome sets the expectation ("about a minute"), and the progress bar shows the end.
- [Pending reminder never applied if the guest never signs in] → nothing is sent, which matches opt-in. Settings shows reminders as off.

## Migration Plan

- Existing phones already have a profile, so `Layout` never shows onboarding to them.
- Ship behind no flag; roll back by reverting the stepper to `ProfileForm` in `SetupScreen`.

## Open Questions

- Exact copy for Welcome's one-line promise. It can match the landing page headline once that change settles.
