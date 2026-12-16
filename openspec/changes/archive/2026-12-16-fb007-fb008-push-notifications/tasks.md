# Tasks

- [x] 1.1 Migration: `push_subscriptions`, `notify_prefs` (owner only, off by default), `partner_push_targets`, `due_workout_reminders` (service role only). Verify: `pnpm test:rls`.
- [x] 1.2 Push copy and payloads with tests (calm, partner push carries only the name). Verify: `supabase/functions/_shared/push.test.ts`.
- [x] 1.3 Edge Functions `notify-partner`, `workout-reminders`; service worker handlers.
- [x] 1.4 Settings → Notifications card (needs account, support, VAPID key); session start announces after sync. Verify: `push.test.ts`, `copy.test.ts`, `e2e/download-data.spec.ts`.
- [x] 1.5 SETUP_BACKEND, DATA_MODEL, LAUNCH updated.
- [x] 1.6 typecheck, test, build pass (`pnpm check:all`).
- [ ] 1.7 Dito: VAPID keys, secrets, deploy functions, hourly schedule, test on both phones.
- [x] 1.8 Archive this change after the PR merges.
