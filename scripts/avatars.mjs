// Draws the ready-made avatars people pick on Profile (FB-051). Our own drawings, so no license to track.
// Run: node scripts/avatars.mjs
// Faceless on purpose (FB-055): no eyes, blush or mouth. Ears, markings and beaks tell the animals apart.
// Ids are saved on profiles: add new ones freely, but never rename or remove one. Keep in step with src/content/avatars.ts.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../public/avatars");
const INK = "#1d2550";

// Canvas is 120 x 120, shown in a circle. Faces sit around x = 60.
const s = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const path = (d, fill) => `<path d="${d}" fill="${fill}" ${s}/>`;
const flat = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const oval = (x, y, rx, ry, fill, line = true) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${line ? ` ${s}` : ""}/>`;
const stroke = (d, w = 4) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
/** Draws the same thing on both sides of the face. */
const both = (shape) => `${shape}<g transform="matrix(-1 0 0 1 120 0)">${shape}</g>`;
const whiskers = both(stroke("M27 71L15 68M27 78L15 80", 3));
/** A gym headband following the top of a face that is `half` wide at that height. */
const band = (color, y = 41, half = 32) =>
  path(`M${60 - half} ${y}Q60 ${y - 12} ${60 + half} ${y}L${60 + half + 3} ${y + 10}Q60 ${y - 2} ${60 - half - 3} ${y + 10}Z`, color);

const AVATARS = {
  fox: ["#bfe3f7", [
    both(path("M27 54L22 17L52 33Z", "#f58a4b") + flat("M31 41L29 28L40 34Z", INK)),
    path("M60 28C86 28 99 46 99 62C99 82 78 100 60 104C42 100 21 82 21 62C21 46 34 28 60 28Z", "#f58a4b"),
    both(flat("M24 63C36 58 53 64 60 82V101C44 97 25 82 24 63Z", "#fff4e6")),
  ]],
  cat: ["#ffd9b8", [
    both(path("M25 56L24 18L53 33Z", "#8d93b8") + flat("M31 40L30 28L41 34Z", "#ffb3b3")),
    oval(60, 65, 40, 35, "#8d93b8"),
    flat("M60 32L55 50H65ZM45 34L43 48L51 49ZM75 34L77 48L69 49Z", "#5f668f"),
    oval(60, 80, 19, 14, "#e9ebf7", false), whiskers,
  ]],
  bear: ["#d9f2b4", [
    both(oval(30, 35, 14, 14, "#a86f4c") + oval(30, 35, 6, 6, "#e3b48f", false)),
    oval(60, 65, 40, 37, "#a86f4c"), band("#ff7f6e"),
    oval(60, 79, 20, 16, "#f0d0b0", false),
  ]],
  panda: ["#ffc9d6", [
    both(oval(29, 34, 14, 14, "#2c3358")),
    oval(60, 65, 41, 37, "#ffffff"),
    both(`<ellipse cx="41" cy="65" rx="11" ry="14" transform="rotate(25 41 65)" fill="#2c3358"/>`),
  ]],
  bunny: ["#c9d3ff", [
    both(path("M39 44C25 26 26 6 35 5C46 4 54 24 53 40Z", "#fffaf2") + flat("M42 34C34 22 33 13 36 12C41 12 46 24 46 34Z", "#ffb3c0")),
    oval(60, 70, 37, 33, "#fffaf2"), band("#7fa2f5", 53, 32), oval(60, 85, 15, 11, "#ffe3ea", false),
  ]],
  frog: ["#ffe59a", [
    both(oval(36, 38, 16, 16, "#7cc46a")),
    oval(60, 69, 43, 32, "#7cc46a"),
    both(oval(36, 38, 14, 14, "#7cc46a", false)),
    flat("M20 74Q60 88 100 74C96 90 80 99 60 99C40 99 24 90 20 74Z", "#d3efb0"),
  ]],
  tiger: ["#bdeee0", [
    both(oval(30, 35, 13, 13, "#ffb347") + oval(30, 35, 5.5, 5.5, "#fff1dc", false)),
    oval(60, 65, 41, 37, "#ffb347"),
    flat("M60 50L55 30Q60 28 65 30ZM45 48L42 33L50 31ZM75 48L78 33L70 31Z", INK),
    both(flat("M20 56L35 61L20 66ZM22 75L36 76L26 84Z", INK)),
    oval(60, 82, 20, 14, "#fff1dc", false),
  ]],
  lion: ["#c4b8f5", [
    path("M60 10L73 17L87 17L93 30L105 38L103 53L110 66L101 78L98 92L84 97L74 108L60 104L46 108L36 97L22 92L19 78L10 66L17 53L15 38L27 30L33 17L47 17Z", "#c9683f"),
    both(oval(34, 41, 9, 9, "#ffcf70")),
    oval(60, 64, 32, 31, "#ffcf70"), oval(60, 77, 16, 12, "#fff1dc", false),
  ]],
  penguin: ["#ffb9a3", [
    oval(60, 66, 41, 43, "#36406f"),
    both(flat("M60 44C50 34 30 38 29 60C28 82 44 98 60 99Z", "#ffffff")),
    band("#6fd3c1", 38, 31),
    path("M50 68Q60 62 70 68Q66 78 60 79Q54 78 50 68Z", "#ffb02e"),
  ]],
  koala: ["#ffe0ec", [
    both(oval(25, 44, 18, 18, "#a9b4cc") + oval(25, 45, 9, 9, "#f7d6e2", false)),
    oval(60, 66, 36, 36, "#a9b4cc"),
    oval(60, 66, 11, 14, INK, false) + oval(56, 60, 3, 4.5, "#6b77a3", false),
  ]],
  dog: ["#a9d8ff", [
    oval(60, 63, 37, 38, "#fff3df"),
    flat("M62 28C82 27 95 44 94 62C92 76 76 78 70 66C66 57 66 44 62 28Z", "#d99a62"),
    both(path("M35 34C17 28 9 46 14 66C17 78 29 78 32 64C34 54 38 46 35 34Z", "#b5733f")),
    path("M36 92Q60 106 84 92L82 99Q60 113 38 99Z", "#ff7f6e") + oval(60, 107, 6, 6, "#ffd84d"),
  ]],
  owl: ["#ffd36e", [
    path("M24 24L42 31Q60 25 78 31L96 24L98 62C98 88 80 104 60 104C40 104 22 88 22 62Z", "#8f7bd6"),
    path("M60 46C50 34 29 40 30 60C31 78 48 86 60 90C72 86 89 78 90 60C91 40 70 34 60 46Z", "#fff8ea"),
    path("M51 57H69L60 75Z", "#ffa03a"),
  ]],
  raccoon: ["#c8efc0", [
    both(path("M24 52L22 24Q38 22 50 35Z", "#9aa0b5") + flat("M30 42L29 31Q37 31 42 36Z", INK)),
    path("M60 30C84 30 101 46 101 66C101 84 78 101 60 102C42 101 19 84 19 66C19 46 36 30 60 30Z", "#9aa0b5"),
    both(flat("M22 70C26 52 44 46 60 56V84C46 84 28 84 22 70Z", "#fff") + flat("M24 70C30 57 46 53 60 61V74C48 80 31 80 24 70Z", "#3a4066")),
    flat("M60 33L55 56H65Z", "#6d748f"), oval(60, 86, 16, 12, "#fff", false),
  ]],
  duck: ["#b9c6ff", [
    path("M56 30C50 20 54 12 62 11C59 16 63 18 68 16C70 22 67 27 64 30Z", "#ffd84d"),
    oval(60, 64, 38, 37, "#ffd84d"),
    oval(60, 73, 21, 11, "#ff9d3c"),
  ]],
  goat: ["#d8e8a8", [
    both(path("M45 40C42 24 32 13 16 14C11 15 11 22 17 22C27 23 31 32 32 45Z", "#c9a477")),
    both(path("M32 53C20 49 9 53 6 65C17 71 29 68 36 61Z", "#e8ddcc")),
    path("M50 92Q60 96 70 92L60 114Z", "#cbbba3"),
    path("M60 32C80 32 92 43 90 60L81 87C77 97 69 101 60 101C51 101 43 97 39 87L30 60C28 43 40 32 60 32Z", "#f7f1e6"),
    oval(60, 84, 18, 13, "#e8ddcc", false),
    both(stroke("M52 80L55 83", 3)),
  ]],
};

mkdirSync(OUT, { recursive: true });
for (const [id, [background, parts]] of Object.entries(AVATARS)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${background}"/>${parts.join("")}</svg>\n`;
  writeFileSync(join(OUT, `${id}.svg`), svg);
}
console.log(`${Object.keys(AVATARS).length} avatars in public/avatars`);
