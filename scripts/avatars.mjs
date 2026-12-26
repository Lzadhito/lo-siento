// Draws the ready-made avatars people pick on Profile (FB-051). Our own drawings, so no license to track.
// Run: node scripts/avatars.mjs
// Ids are saved on profiles: add new ones freely, but never rename or remove one. Keep in step with src/content/avatars.ts.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../public/avatars");
const INK = "#1d2550";
const BLUSH = "#ff9d9d";

// Canvas is 120 x 120, shown in a circle. Faces sit around x = 60.
const s = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const path = (d, fill) => `<path d="${d}" fill="${fill}" ${s}/>`;
const flat = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const oval = (x, y, rx, ry, fill, line = true) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${line ? ` ${s}` : ""}/>`;
const stroke = (d, w = 4) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
/** Draws the same thing on both sides of the face. */
const both = (shape) => `${shape}<g transform="matrix(-1 0 0 1 120 0)">${shape}</g>`;
const eyes = (x = 43, y = 62, r = 5.5) =>
  [x, 120 - x].map((cx) => oval(cx, y, r, r + 1, INK, false) + oval(cx + 1.8, y - 2.4, 1.9, 1.9, "#fff", false)).join("");
const blush = (x = 32, y = 75) => both(oval(x, y, 6, 4, BLUSH, false));
const smile = (y = 80, w = 7) => stroke(`M${60 - w} ${y}Q${60 - w / 2} ${y + 6} 60 ${y}Q${60 + w / 2} ${y + 6} ${60 + w} ${y}`, 3.5);
const nose = (y = 73, fill = INK) => `<path d="M54 ${y}H66L60 ${y + 6}Z" fill="${fill}" stroke="${fill}" stroke-width="3" stroke-linejoin="round"/>`;
const whiskers = both(stroke("M27 71L15 68M27 78L15 80", 3));
/** A gym headband following the top of a face that is `half` wide at that height. */
const band = (color, y = 41, half = 32) =>
  path(`M${60 - half} ${y}Q60 ${y - 12} ${60 + half} ${y}L${60 + half + 3} ${y + 10}Q60 ${y - 2} ${60 - half - 3} ${y + 10}Z`, color);

const AVATARS = {
  fox: ["#bfe3f7", [
    both(path("M27 54L22 17L52 33Z", "#f58a4b") + flat("M31 41L29 28L40 34Z", INK)),
    path("M60 28C86 28 99 46 99 62C99 82 78 100 60 104C42 100 21 82 21 62C21 46 34 28 60 28Z", "#f58a4b"),
    both(flat("M24 66C34 62 50 66 60 82V101C44 97 25 82 24 66Z", "#fff4e6")),
    eyes(42, 60), nose(78), smile(88, 6),
  ]],
  cat: ["#ffd9b8", [
    both(path("M25 56L24 18L53 33Z", "#8d93b8") + flat("M31 40L30 28L41 34Z", "#ffb3b3")),
    oval(60, 65, 40, 35, "#8d93b8"),
    flat("M60 32L55 47H65ZM45 34L43 45L51 46ZM75 34L77 45L69 46Z", "#5f668f"),
    oval(60, 80, 17, 12, "#e9ebf7", false), whiskers, eyes(42, 62), blush(30, 76), nose(72, "#ff8f8f"), smile(81),
  ]],
  bear: ["#d9f2b4", [
    both(oval(30, 35, 14, 14, "#a86f4c") + oval(30, 35, 6, 6, "#e3b48f", false)),
    oval(60, 65, 40, 37, "#a86f4c"), band("#ff7f6e"),
    oval(60, 81, 18, 14, "#f0d0b0", false), eyes(42, 65), blush(30, 78), nose(74), smile(83),
  ]],
  panda: ["#ffc9d6", [
    both(oval(29, 34, 14, 14, "#2c3358")),
    oval(60, 65, 41, 37, "#ffffff"),
    both(`<ellipse cx="41" cy="63" rx="11" ry="13" transform="rotate(25 41 63)" fill="#2c3358"/>`),
    [43, 77].map((x) => oval(x, 62, 7, 7.5, "#fff", false) + oval(x, 62, 5, 5.5, INK, false) + oval(x + 1.6, 60, 1.8, 1.8, "#fff", false)).join(""),
    blush(29, 80), nose(76), smile(85),
  ]],
  bunny: ["#c9d3ff", [
    both(path("M39 44C25 26 26 6 35 5C46 4 54 24 53 40Z", "#fffaf2") + flat("M42 34C34 22 33 13 36 12C41 12 46 24 46 34Z", "#ffb3c0")),
    oval(60, 70, 37, 33, "#fffaf2"), eyes(44, 67), blush(33, 80), nose(77, "#ff8fa3"),
    `<rect x="55.500" y="88" width="9" height="7" rx="2" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`, smile(86),
  ]],
  frog: ["#ffe59a", [
    both(oval(36, 38, 16, 16, "#7cc46a")),
    oval(60, 69, 43, 32, "#7cc46a"),
    both(oval(36, 38, 14, 14, "#7cc46a", false)),
    [36, 84].map((x) => oval(x, 37, 9, 9, "#fff") + oval(x, 38, 4.5, 5, INK, false)).join(""),
    both(oval(54, 63, 1.8, 1.8, INK, false)), blush(27, 72), stroke("M37 75Q60 94 83 75"),
  ]],
  tiger: ["#bdeee0", [
    both(oval(30, 35, 13, 13, "#ffb347") + oval(30, 35, 5.5, 5.5, "#fff1dc", false)),
    oval(60, 65, 41, 37, "#ffb347"),
    flat("M60 47L55 30Q60 28 65 30ZM45 45L42 33L50 31ZM75 45L78 33L70 31Z", INK),
    both(flat("M20 58L33 62L20 67ZM22 75L34 76L26 84Z", INK)),
    oval(60, 82, 19, 13, "#fff1dc", false), eyes(43, 63), nose(74, "#e8604c"), smile(83),
  ]],
  lion: ["#c4b8f5", [
    path("M60 10L73 17L87 17L93 30L105 38L103 53L110 66L101 78L98 92L84 97L74 108L60 104L46 108L36 97L22 92L19 78L10 66L17 53L15 38L27 30L33 17L47 17Z", "#c9683f"),
    both(oval(34, 41, 9, 9, "#ffcf70")),
    oval(60, 64, 32, 31, "#ffcf70"), oval(60, 79, 14, 10, "#fff1dc", false), eyes(47, 61, 5), blush(38, 74), nose(71), smile(80, 6),
  ]],
  penguin: ["#ffb9a3", [
    oval(60, 66, 41, 43, "#36406f"),
    both(flat("M60 44C50 34 30 38 29 60C28 82 44 98 60 99Z", "#ffffff")),
    band("#6fd3c1", 38, 31), eyes(45, 63), blush(37, 76),
    path("M50 72Q60 66 70 72Q66 82 60 83Q54 82 50 72Z", "#ffb02e"),
  ]],
  koala: ["#ffe0ec", [
    both(oval(25, 44, 18, 18, "#a9b4cc") + oval(25, 45, 9, 9, "#f7d6e2", false)),
    oval(60, 66, 36, 36, "#a9b4cc"), eyes(43, 62), blush(34, 78),
    `<rect x="51" y="62" width="18" height="24" rx="9" fill="${INK}"/>` + oval(57, 68, 2.5, 4, "#6b77a3", false), smile(90, 6),
  ]],
  dog: ["#a9d8ff", [
    oval(60, 63, 37, 38, "#fff3df"),
    flat("M62 28C82 27 95 44 94 62C92 76 76 78 70 66C66 57 66 44 62 28Z", "#d99a62"),
    both(path("M35 34C17 28 9 46 14 66C17 78 29 78 32 64C34 54 38 46 35 34Z", "#b5733f")),
    eyes(45, 60), nose(71),
    path("M55 86V92Q60 100 65 92V86Z", "#ff8f8f"), stroke("M60 78V82M48 80Q54 88 60 82Q66 88 72 80", 3.5),
  ]],
  owl: ["#ffd36e", [
    path("M24 24L42 31Q60 25 78 31L96 24L98 62C98 88 80 104 60 104C40 104 22 88 22 62Z", "#8f7bd6"),
    flat("M60 78C72 78 80 84 81 90C74 98 67 101.500 60 101.500C53 101.500 46 98 39 90C40 84 48 78 60 78Z", "#d9cffa"),
    both(oval(43, 58, 17, 17, "#fff8ea")), eyes(45, 59, 7), path("M54 68H66L60 79Z", "#ffa03a"),
    both(stroke("M50 89Q53 93 56 89", 3)),
  ]],
  raccoon: ["#c8efc0", [
    both(path("M24 52L22 24Q38 22 50 35Z", "#9aa0b5") + flat("M30 42L29 31Q37 31 42 36Z", INK)),
    path("M60 30C84 30 101 46 101 66C101 84 78 101 60 102C42 101 19 84 19 66C19 46 36 30 60 30Z", "#9aa0b5"),
    both(flat("M22 68C28 56 44 48 56 52L57 68C48 80 32 80 22 68Z", "#fff") + flat("M25 69C31 58 44 53 53 57L54 67C47 76 33 77 25 69Z", "#3a4066")),
    [43, 77].map((x) => oval(x, 65, 6, 6.5, "#fff", false) + oval(x, 65, 4.5, 5, INK, false) + oval(x + 1.5, 63, 1.6, 1.6, "#fff", false)).join(""),
    oval(60, 84, 15, 12, "#fff", false), nose(78), smile(87, 6),
  ]],
  duck: ["#b9c6ff", [
    path("M56 30C50 20 54 12 62 11C59 16 63 18 68 16C70 22 67 27 64 30Z", "#ffd84d"),
    oval(60, 64, 38, 37, "#ffd84d"), eyes(42, 56), blush(31, 70),
    path("M38 74Q60 58 82 74Q80 90 60 91Q40 90 38 74Z", "#ff9d3c"), stroke("M42 77Q60 84 78 77", 3.5),
  ]],
};

mkdirSync(OUT, { recursive: true });
for (const [id, [background, parts]] of Object.entries(AVATARS)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${background}"/>${parts.join("")}</svg>\n`;
  writeFileSync(join(OUT, `${id}.svg`), svg);
}
console.log(`${Object.keys(AVATARS).length} avatars in public/avatars`);
