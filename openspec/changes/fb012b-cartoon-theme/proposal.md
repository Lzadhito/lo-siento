# FB-012b: Cartoon look by default

## Why
Dito asked for the app itself to look cartoonish (FB-012, "like Brawl Stars + animations"). The first pass was a mild, opt-in "Playful" theme. This makes the look bold and game-like and turns it on for everyone.

## What changes
- New daisyUI theme `cartoon` replaces `playful`: soft mint backdrop, green main buttons, red and sunny-yellow accents, 3 px navy outlines, hard drop shadows, glossy pressable buttons, outlined page titles.
- Fonts bundled in the app (Lilita One for display, Nunito for text; both SIL OFL, latin only, precached for offline).
- Motion: cards pop in with a small overshoot, toggles and the active dock icon "boing". Off with reduced motion. Never a shake (rule 3). Red is a decorative accent only (avatar, active tab), never a missed-session or error color.
- `cartoon` is the default. Calm (cupcake) stays in Settings → Look. A stored `playful` choice reads as `cartoon`.
- Original palette and type; no assets, logos, or characters from any game.

## Impact
`src/app/styles.css`, `src/app/theme.ts`, `index.html`, `vite.config.ts` (precache woff2), `e2e/theme.spec.ts`, two font packages.
