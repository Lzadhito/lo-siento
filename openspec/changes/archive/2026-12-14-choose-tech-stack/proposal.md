# Proposal

## Why

M0 (14-15 Dec) is the last cheap moment to change the stack (`docs/ARCHITECTURE.md` says so). Dito wants Solid 2.0 and daisyUI (cupcake) on the frontend and Netlify for hosting, with every service on a permanent free plan, not a trial. Cloudflare D1 was considered and rejected: SQLite has no row-level security, so the wife's privacy would rely on API code instead of the database (CLAUDE.md rule 1).

## What Changes

- **BREAKING (docs/plan only, no code exists yet):** UI framework moves from React + Framework7 React to **Solid 2.0** (CSR-only SPA, no SSR, no SolidStart).
- **BREAKING:** component library moves from Framework7 to **daisyUI 5 on Tailwind CSS 4**, theme `cupcake`. CLAUDE.md rule 8 is reworded to point at daisyUI.
- **Hosting:** static build is deployed to **Netlify Free**. Only merges to `main` create production deploys; branch/preview deploys stay free.
- **Unchanged:** Supabase (Auth, Postgres + RLS, private Storage, Edge Function `estimate-food`), Dexie + outbox sync, vite-plugin-pwa, Zod, Vitest, Playwright, TypeScript strict.
- **Explicitly rejected:** Cloudflare D1 / Workers (no RLS; would need custom auth and R2 for photos).
- **M0 gains a short compatibility spike** for Solid 2.0, which went stable on 17 Nov 2026 and is about four weeks old.
- Free-tier limits that affect daily use (Supabase pausing after 7 idle days, no automatic backups on Supabase Free, Netlify's 300-credit cap) get written down with a mitigation for each.

## Capabilities

### New Capabilities
None. This change picks tools and updates project docs. Nothing a user sees changes, so `skip_specs: true` is set.

### Modified Capabilities
None.

## Impact

- `CLAUDE.md`: Stack line, rule 8, folder notes.
- `docs/ARCHITECTURE.md`: diagram, "Why these choices" table, new "Hosting and free-tier limits" section, removes the "stack is a proposal" note.
- `docs/ROADMAP.md`: M0 adds the spike and the Netlify setup; "What you need to prepare" adds a Netlify account.
- `docs/FEEDBACK.md`: new item for a data export / backup feature (P2), because Supabase Free has no automatic backups.
- No application code exists yet, so nothing needs migrating. The M0 scaffold will use this stack.
