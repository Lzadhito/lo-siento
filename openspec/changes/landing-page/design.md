# Design

**1. `/welcome`, and Home stays at `/`.** `gate()` sends a new browser visitor to `/welcome`. Moving Home instead would break every shortcut and link.

**2. Installed = standalone display mode** (`isInstalled()` in `src/app/install.ts`, shared with the install toast). Someone who opened it from the home screen already chose the app.

**3. The app's own parts, not screenshots.** The castle, level road, feed cards, race road and crowns are the real components with made-up friends, and the friends' words come from `src/features/friends/copy.ts`. When a feature changes its look, the page follows. The levels on the road come from the real rules (`roadOf`).

**4. The poke and high five buttons can be tried.** They change only on the page. Nothing is saved or sent.

**5. Link picture.** `public/share.jpg` (1200 x 630), a jpg so the service worker doesn't make every phone download it.

**6. No promise of notifications.** They aren't live, so the page never mentions them.
