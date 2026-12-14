# Tasks

## 1. Solid 2.0 compatibility spike (timebox 2 h, scratch folder, not committed)

- [x] 1.1 Scaffold a throwaway Vite + `solid-js@2` + `@solidjs/web` + TypeScript strict app in the scratchpad; verify `vite build` succeeds and record exact versions
  - Done: solid-js 2.0.5, @solidjs/web 2.0.5, vite-plugin-solid 3.0.0-next.27, vite 8.4.3. `jsxImportSource` must be `@solidjs/web` (not `solid-js`, which has no `jsx-runtime` export in 2.0). Build succeeded.
- [x] 1.2 Add `@solidjs/router` with 2-3 routes; verify navigation works and a deep link reloads correctly via `vite preview` with an SPA fallback
  - Done: @solidjs/router 2.0.1. The router API changed from JSX `<Router>/<Route>` to a config object (`createRouter({ routes })`); there is no `<A>` link component anymore, plain `<a href={paths.x}>` is intercepted by delegation. Playwright confirmed nav between 3 routes and a direct hit on `/about` and `/kit` both returned the app (SPA fallback via `vite preview`).
- [x] 1.3 Add Dexie with one table and bridge `liveQuery` to a Solid 2.0 reactive value; verify adding a row updates the list with no manual refresh
  - Done: dexie 4.4.7. `liveQuery(...).subscribe()` into `createSignal` works the same as on Solid 1.x. Playwright: clicking "add" grew the rendered list from 0 to 1 item with no manual refresh.
- [x] 1.4 Add `vite-plugin-pwa`; verify with Playwright (390 px, offline after first load) that the app shell still loads
  - Done: vite-plugin-pwa 2.0.0, generateSW. Playwright at 390x844: first visit online, then `context.setOffline(true)` and reload — the app shell still loaded.
- [x] 1.5 Add Vitest + a Solid component test; verify `vitest run` passes on 2.0
  - Done: vitest 5.1.2 + @solidjs/testing-library 1.0.0-rc.2 (peers on `solid-js >=2.0.0-0`; the stable 0.8.10 only supports 1.x) + jsdom. One component test passed.
- [x] 1.6 Add Tailwind 4 + daisyUI 5 with `cupcake` as the only theme; verify `btn`, `dock` and `modal` render at 390 px (screenshot)
  - Done: tailwindcss + @tailwindcss/vite 4.3.5, daisyui 5.8.3, `@plugin "daisyui" { themes: cupcake --default; }`. Screenshot at 390x844 confirmed `btn`, `dock` and `modal` all render correctly (daisyUI 5's `.modal.modal-open` div pattern still works; the modal has a ~300ms CSS transition before its backdrop/box are fully opaque, so a screenshot taken mid-transition can look empty — worth remembering for any future UI test).
- [x] 1.7 Decide Solid 2.0 vs 1.9 per the D6 exit rule and report the result and the pinned versions to Dito; verify the decision is written in design.md D1
  - Done: items 1.1-1.4 all passed, so **Solid 2.0 is used**, not the 1.9 fallback. Decision and pinned versions recorded in design.md D1.

## 2. Update project docs

- [x] 2.1 Update `CLAUDE.md`: Stack line (Solid 2.0 or the spike's outcome, `@solidjs/router`, Tailwind 4 + daisyUI 5 cupcake, Netlify), rule 8 → daisyUI; verify `grep -i framework7 CLAUDE.md` returns nothing
- [x] 2.2 Update `docs/ARCHITECTURE.md`: diagram (UI = Solid + daisyUI, Netlify static hosting), "Why these choices" table, remove "this stack is a proposal" note; verify no React/Framework7 mentions remain
- [x] 2.3 Add a "Hosting and free-tier limits" section to `docs/ARCHITECTURE.md` (Supabase pause + no backups, Netlify credits + deploy budget, Netlify headers/SPA fallback, public vs secret env vars); verify every risk in design.md has a matching line
- [x] 2.4 Update `docs/ROADMAP.md`: M0 includes "Netlify site linked to `main`" and "Done when" includes the deployed URL installed on 2 phones; add "Netlify account" to "What you need to prepare"; verify the checklist reads correctly
- [x] 2.5 Add a FEEDBACK row for "Download my data / backup" (type idea, area pwa/sync, P2, status triaged, note: Supabase Free has no automatic backups); verify the row uses the next free FB ID

## 3. Integration check

- [x] 3.1 Run `grep -rniE "framework7|react" CLAUDE.md docs/` and verify only intentional mentions remain (e.g. "reactions" table names)
- [x] 3.2 Run `npx -y @fission-ai/openspec@latest validate choose-tech-stack` and verify it passes

## Workflow follow-up

- Commit the doc updates on the working branch and push.
- Archive the change with `/openspec-archive-change` after Dito approves.
- Start M0 scaffold with the chosen stack.
