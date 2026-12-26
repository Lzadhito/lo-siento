# Design

## Decisions
- **D1 One progress system.** The crown reads the same steps as the path. No points, coins or second counter to understand.
- **D2 Early crowns come fast, later ones slowly.** The first lands on the first workout because that is when a beginner needs it. The thresholds (1, 6, 12, 24, 48, 96) are Claude's picks, not from a study. They live in `constants.ts`.
- **D3 A crown never goes away.** Time off changes nothing. The one exception is deleting a workout, which takes its step back.
- **D4 The same crowns for everyone.** King or queen is never asked and never guessed from sex.
- **D5 Private for now.** A crown gives away roughly how many workouts someone did, so friends see the plain avatar. Showing it to friends would need its own sharing choice, and comparing crowns could put a beginner off.
- **D6 Drawn in code as SVG** in the avatars' style (navy outline, flat pastel fills). Small, offline, sharp at every size.
- **D7 The castle never promises too much.** It shows the crown this road earns. Some roads earn none (steps 24 to 35), so then the next crown shows as a shape. After the sixth crown the castle keeps the royal crown.
- **D8 Gold is for the wide main button only.** Picked options stay periwinkle, so a choice never looks like "go". It needs the same contrast as today: navy text at WCAG AA or better in both looks.
- **D9 The picture never carries information alone.** The road keeps its "Step 8 of 12" label for screen readers; crowns have names there too.

## Risks
- **It may be a novelty that fades.** The `small-wins` check after four weeks covers the crown too: if workout days didn't go up, simplify it.
- **More picture means a longer Home.** The road is about 150 px taller than the dots. The start button stays above it.
- **An installed app may keep the old icon.** Phones refresh it on their own schedule, and on iPhone it usually takes adding the app to the home screen again.
