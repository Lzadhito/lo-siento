# Proposal: CP01 Local foundation (14-15 Dec)

## Why
Every later checkpoint needs a running PWA that stores data on the phone. Building local-first now means no third-party account is needed until CP07, and the gym-offline rule holds from day one.

## What Changes
- Scaffold Vite + Solid 2.0 + TypeScript (strict) + Tailwind 4 / daisyUI cupcake + vite-plugin-pwa + Zod + Vitest + Playwright (per CLAUDE.md and the archived choose-tech-stack change); scripts `typecheck`, `test`, `build`.
- App shell, routing, installable PWA manifest, precache of app shell and `src/content/`.
- Dexie database for every table in `DATA_MODEL.md`, sync-ready: phone-generated UUIDs, `created_at` / `updated_at` / `deleted_at`, and an `outbox` that records every write (nothing sends it yet).
- Local profile setup: "Who is using this phone?" (Dito or wife), sex, birth year (required), height, weight, sessions per week, pregnant/breastfeeding flag. `share_with_partner` defaults to false.
- `src/content/` loaders with Zod schemas for exercises, programs, machines, replacements, foods.

## Capabilities

### New Capabilities
- `app-shell`: installable offline PWA shell and navigation.
- `local-store`: on-device data store, write path through the outbox, soft delete.
- `user-profile`: per-person profile and its required fields.
- `content-catalog`: validated static content in `src/content/`.

### Modified Capabilities
None.

## Impact
- Creates `src/app`, `src/data`, `src/content`, `src/domain`.
- The local profile id must later be linked to the Supabase user id (CP07). Design this in `design.md`.
- Out of scope: login, Supabase, any network calls.
