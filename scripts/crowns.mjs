// Draws the six crowns (FB-054) into public/crowns, in the avatars' style. Run: node scripts/crowns.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const K = "#1d2550";
const s = (w = 13) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const gem = (x, y, c, r = 13) => `<path d="M${x} ${y - r * 1.25}L${x + r} ${y}L${x} ${y + r * 1.25}L${x - r} ${y}Z" fill="${c}" ${s(8)}/>`;
const ball = (x, y, c, r = 16) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${s(11)}/>`;
const M = { bronze: ["#e39a63", "#f7c79c", "#c57a45"], silver: ["#c6d0ea", "#f0f4ff", "#9facd0"], gold: ["#ffcf4d", "#ffe996", "#f0a93a"] };
// Crown stages 1-6 in the box -130 -110 260 210. Each one keeps the previous shape and adds a piece.
function crown(st) {
  if (st <= 0) return "";
  if (st === 1) {
    // laurel band
    const leaf = (x, y, a, f) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C-20 -14 -20 -42 0 -60C20 -42 20 -14 0 0Z" fill="${f}" ${s(10)}/>`;
    return (
      `<path d="M-104 56Q0 92 104 56" fill="none" ${s(26)}/><path d="M-104 56Q0 92 104 56" fill="none" stroke="#6fbf67" stroke-width="10" stroke-linecap="round"/>` +
      [
        [-100, 54, -34],
        [-62, 64, -22],
        [-22, 70, -8],
      ]
        .map(([x, y, a], i) => leaf(x, y, a, i % 2 ? "#b6ea9c" : "#86d279") + leaf(-x, y, -a, i % 2 ? "#b6ea9c" : "#86d279"))
        .join("")
    );
  }
  const [c, hi, lo] = st === 2 ? M.bronze : st === 3 ? M.silver : M.gold;
  const body =
    st === 2
      ? "M-104 72L-112 14Q-50 24 0 -40Q50 24 112 14L104 72Q0 96 -104 72Z"
      : st === 3
        ? "M-106 72L-120 -30L-56 14L0 -62L56 14L120 -30L106 72Q0 96 -106 72Z"
        : "M-106 72L-122 -40L-60 10L0 -74L60 10L122 -40L106 72Q0 96 -106 72Z";
  let o = "";
  if (st >= 6) o += `<path d="M-92 40Q-84 -84 0 -66Q84 -84 92 40Z" fill="#ff7d6b" ${s()}/>`;
  o += `<path d="${body}" fill="${c}" ${s()}/>`;
  o +=
    st === 2
      ? `<path d="M-96 34Q-50 36 -22 6" fill="none" stroke="${hi}" stroke-width="9" stroke-linecap="round"/>`
      : `<path d="M-100 -4L-94 28M-12 -36L-34 -4" fill="none" stroke="${hi}" stroke-width="10" stroke-linecap="round"/>`;
  if (st >= 6)
    o +=
      `<path d="M-112 50Q0 78 112 50L108 82Q0 108 -108 82Z" fill="#fff" ${s()}/>` +
      [-72, -36, 0, 36, 72].map((x) => `<path d="M${x} ${72 - Math.abs(x) * 0.09}v9" ${s(9)}/>`).join("");
  else o += `<path d="M-108 48Q0 74 108 48L105 74Q0 98 -105 74Z" fill="${lo}" ${s(10)}/>`;
  if (st === 2) o += ball(0, -46, "#8fb0fa", 15);
  if (st === 3) o += ball(-120, -36, hi, 13) + ball(0, -68, "#8fb0fa", 16) + ball(120, -36, hi, 13);
  if (st >= 4) o += ball(-122, -46, "#ffe996") + ball(0, -82, st >= 5 ? "#ff7d6b" : "#ffe996", 18) + ball(122, -46, "#ffe996");
  if (st >= 5) o += gem(-66, 34, "#8fb0fa", 12) + gem(0, 26, "#ff7d6b", 16) + gem(66, 34, "#8fb0fa", 12);
  return o;
}

const names = ["leaves", "bronze", "silver", "gold", "jewels", "royal"]; // src/content/crowns.ts
const out = new URL("../public/crowns/", import.meta.url);
mkdirSync(out, { recursive: true });
names.forEach((name, i) =>
  writeFileSync(new URL(`${name}.svg`, out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-146 -112 292 222">${crown(i + 1)}</svg>\n`),
);
