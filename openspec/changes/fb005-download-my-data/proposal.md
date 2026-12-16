# Proposal: Download my data (FB-005)

## Why
Supabase Free has no automatic backups, and a phone's copy is only partial. People should be able to keep their own copy.

## What Changes
- Settings gets a "Your data" card with **Download my data**. It saves one JSON file (`lo-siento-YYYY-MM-DD.json`) with the person's own live rows: profile, sessions, sets, settings, swaps, pain checks, doubts, food, my foods, weight, check-ins, rewards, week plans, plus the household's machines and reactions that involve them.
- Made on the phone from Dexie, so it works offline. Never includes the partner caches, the outbox, deleted rows or another profile's rows (rule 1).
- File has `app`, `format: 1` and `exported_at`, so a future restore can read it.

Assumptions (Dito didn't answer): export only, no restore yet; JSON (not CSV); photos not included (only their paths).

## Capabilities

### New Capabilities
- `data-export`: download your own data as a file.

## Impact
- New `src/data/export.ts` with tests, `src/features/profile/DownloadData.tsx`, `SettingsScreen.tsx`; e2e `e2e/download-data.spec.ts`; `docs/ARCHITECTURE.md`.
