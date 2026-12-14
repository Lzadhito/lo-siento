# Tasks

## 1. Solid 2.0 compatibility spike (timebox 2 h, scratch folder, not committed)

- [ ] 1.1 Scaffold a throwaway Vite + `solid-js@2` + `@solidjs/web` + TypeScript strict app in the scratchpad; verify `vite build` succeeds and record exact versions
- [ ] 1.2 Add `@solidjs/router` with 2-3 routes; verify navigation works and a deep link reloads correctly via `vite preview` with an SPA fallback
- [ ] 1.3 Add Dexie with one table and bridge `liveQuery` to a Solid 2.0 reactive value; verify adding a row updates the list with no manual refresh
- [ ] 1.4 Add `vite-plugin-pwa`; verify with Playwright (390 px, offline after first load) that the app shell still loads
- [ ] 1.5 Add Vitest + a Solid component test; verify `vitest run` passes on 2.0
- [ ] 1.6 Add Tailwind 4 + daisyUI 5 with `cupcake` as the only theme; verify `btn`, `dock` and `modal` render at 390 px (screenshot)
- [ ] 1.7 Decide Solid 2.0 vs 1.9 per the D6 exit rule and report the result and the pinned versions to Dito; verify the decision is written in design.md D1

## 2. Update project docs

- [ ] 2.1 Update `CLAUDE.md`: Stack line (Solid 2.0 or the spike's outcome, `@solidjs/router`, Tailwind 4 + daisyUI 5 cupcake, Netlify), rule 8 → daisyUI; verify `grep -i framework7 CLAUDE.md` returns nothing
- [ ] 2.2 Update `docs/ARCHITECTURE.md`: diagram (UI = Solid + daisyUI, Netlify static hosting), "Why these choices" table, remove "this stack is a proposal" note; verify no React/Framework7 mentions remain
- [ ] 2.3 Add a "Hosting and free-tier limits" section to `docs/ARCHITECTURE.md` (Supabase pause + no backups, Netlify credits + deploy budget, Netlify headers/SPA fallback, public vs secret env vars); verify every risk in design.md has a matching line
- [ ] 2.4 Update `docs/ROADMAP.md`: M0 includes "Netlify site linked to `main`" and "Done when" includes the deployed URL installed on 2 phones; add "Netlify account" to "What you need to prepare"; verify the checklist reads correctly
- [ ] 2.5 Add a FEEDBACK row for "Download my data / backup" (type idea, area pwa/sync, P2, status triaged, note: Supabase Free has no automatic backups); verify the row uses the next free FB ID

## 3. Integration check

- [ ] 3.1 Run `grep -rniE "framework7|react" CLAUDE.md docs/` and verify only intentional mentions remain (e.g. "reactions" table names)
- [ ] 3.2 Run `npx -y @fission-ai/openspec@latest validate choose-tech-stack` and verify it passes

## Workflow follow-up

- Commit the doc updates on the working branch and push.
- Archive the change with `/openspec-archive-change` after Dito approves.
- Start M0 scaffold with the chosen stack.
