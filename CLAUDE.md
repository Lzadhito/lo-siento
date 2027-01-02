# CLAUDE.md

**Side Quest**, a pocket coach PWA for two beginners: Dito and his wife. Gym training, eating, and consistency.
**Built for two, designed for many:** no person names in shared code or content; people are users with profiles, loads are tiers.
Target launch: **Sunday, 20 Dec 2026** (training session at the gym). Everything after it is in `docs/ROADMAP.md`.

## Read before working
| Document | Contents | Read when |
|---|---|---|
| `docs/PRD.md` | Features F01-F25 and done criteria | always, before any new feature |
| `docs/PRD_DETAIL.md` | Behavior details, metrics, problem map | working on features F01-F25 |
| `docs/PRD_LANJUTAN.md` | F26-F44, after the full feature set (4 Jan) | designing structure; don't code yet |
| `docs/ARCHITECTURE.md` | Stack, offline, sync, privacy, AI | touching structure or data |
| `docs/DATA_MODEL.md` | Tables and access rules | touching the database |
| `docs/RULES.md` | Load, calorie, and safety formulas | touching logic |
| `docs/CONTENT.md` | Programs, replacements, machines, foods | touching content |
| `docs/ROADMAP.md` | Work order | start of each session |
| `docs/FEEDBACK.md` | Idea/bug inbox with status tracking | start of each session; when Dito says "add to feedback" |
| `docs/LAUNCH.md` | Launch sign-off checklist (assumptions, sources, deploy, dry run) | changing an assumed number; before deploying |

## OpenSpec
Spec-driven workflow is set up (`openspec/`, skills in `.claude/skills/`, sources in `.agents/skills/`; commit both).
Use `/openspec-propose "idea"` to plan a change, `/openspec-apply-change` to implement it, `/openspec-archive-change` when done.
The proposal is the plan Dito approves before coding. CLI: `npx -y @fission-ai/openspec@latest <cmd>`.

## Stack
Bun (installs packages and runs scripts: `bun run <script>`; don't use `bun test`, tests are Vitest), Vite, Solid 2.0 (`@solidjs/web`, `@solidjs/router`), TypeScript (strict), Tailwind CSS 4 + daisyUI 5 (custom `arcade` theme only: Light (`arcade`, default) and Dark (`arcade-dark`); color palettes in `src/app/palettes.css`), Dexie, Supabase, vite-plugin-pwa, Zod, Vitest, Playwright. Hosted on Cloudflare (static build).
Use the latest stable versions when scaffolding, then pin them in the lockfile. Exception: `vite-plugin-solid` and `@solidjs/testing-library` are pinned to a prerelease (see `docs/ARCHITECTURE.md`) because their stable releases don't yet support Solid 2.0 — move both to stable once published.

## Rules that must not be broken
1. **Wife's privacy.** Visibility is enforced in the database (RLS), not just hidden in the UI. Default: hidden. Two exceptions (Dito, 27 and 29 Dec): any signed-in person can find a name and avatar, and new profiles start with sessions and lifting progress shown to friends they accepted. Body weight stays off.
2. **Offline-first.** All actions at the gym and food logging must work without signal. The UI reads from Dexie, not directly from Supabase.
3. **No judgment.** No "failed", "debt", daily streaks, red color for missed sessions, or exercise as punishment. Three exceptions (owner): friends may see "quiet for N days" in the feed, never the person themselves, and two people may race once both agree (29 Dec); the story picture shows a day streak that follows the weekly goal and never says it was lost (2 Jan, `docs/RULES.md` "Day streak"). No ranking of all friends.
4. **AI is only for calorie/protein estimates** from free-text input. Keys stay on the server only. Send only the food description and the reference list.
5. **Back-friendly by choice.** Every lift is pickable, and one that isn't back-safe carries a "Not safe for back pain" chip (`docs/RULES.md` "Barbell"). Recommended sessions stay back-friendly. Don't add exercises beyond `docs/CONTENT.md`.
6. **No manual steps outside the app.** No spreadsheets. Content lives in `src/content/`.
7. **Don't make up nutrition numbers.** Every food item has a `source`; if none exists yet, mark it `verified: false`.
8. **Don't design components from scratch** when daisyUI already has them.

## How to work
- UI language: English, casual, short. Show, don't explain: a picture or icon plus one short line beats a description or a list of steps (Dito, 27 Dec). Code and variable names: English.
- **Mobile only for now** (and always mobile first): design and test at 360-430 px width. Big buttons, usable one-handed. No desktop/tablet layouts or breakpoints until Dito says so; wider screens just show the same mobile layout.
- Work on one milestone at a time. Make a plan first, wait for approval, then code.
- Logic in `RULES.md` is written as pure functions in `src/domain/` with unit tests.
- When done: run `typecheck`, `test`, `build`. Report failures exactly as they are.
- Explain things to Dito in English, conceptually, in short chunks. He is a senior frontend developer learning fullstack.
- If documents conflict or are unclear, ask. Don't guess on body safety or privacy matters.

## Folder structure
```
src/
  app/        routing, layout
  features/   session, food, progress, partner, safety
  domain/     pure logic (progression, nutrition, week, replacement)
  data/       dexie, sync, supabase client
  content/    program, exercises, machines, foods (JSON/TS)
supabase/
  migrations/
  functions/estimate-food/
```
