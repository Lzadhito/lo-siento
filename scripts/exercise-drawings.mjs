// Draws the start and end pictures for exercises that have no free photo (docs/CONTENT.md "Media").
// Run: node scripts/exercise-drawings.mjs
// A side-view figure with fixed limb lengths: each pose gives the hips, shoulders, hands and feet, and the
// elbows and knees are worked out, so the body keeps its proportions between the two pictures.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../public/media/exercises");
const FLOOR = 375;
const ARM = [58, 54];
const LEG = [80, 78];

const C = {
  line: "#2b2f55", skin: "#f0b48f", skinFar: "#d2946f", shirt: "#7c8cf0", shorts: "#3f4a86", shortsFar: "#323b6d",
  shoe: "#ff9f6e", shoeFar: "#d97f51", hair: "#4a3630", steel: "#9aa3c0", dark: "#4b5275", pad: "#5f6a9c", band: "#ff7f50",
};

const r = (n) => Math.round(n * 10) / 10;
const line = (pts, w, color) =>
  `<polyline points="${pts.map(([x, y]) => `${r(x)},${r(y)}`).join(" ")}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** A thick line with a dark outline. */
const tube = (pts, w, color) => line(pts, w + 5, C.line) + line(pts, w, color);
const disc = (x, y, rad, color) => `<circle cx="${r(x)}" cy="${r(y)}" r="${rad}" fill="${color}" stroke="${C.line}" stroke-width="2.5"/>`;
const box = (x, y, w, h, color, rx = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${color}" stroke="${C.line}" stroke-width="2.5"/>`;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** The joint between two bones. `side` 1 or -1 picks which way it bends. */
function joint(from, to, [a, b], side) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const full = Math.hypot(dx, dy);
  const d = Math.min(full, a + b - 0.01);
  const along = (a * a - b * b + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, a * a - along * along)) * side;
  const u = [dx / full, dy / full];
  const mid = [from[0] + u[0] * along - u[1] * off, from[1] + u[1] * along + u[0] * off];
  return { mid, end: [from[0] + u[0] * d, from[1] + u[1] * d] };
}

function leg(hip, l, far) {
  const { mid, end } = joint(hip, l.foot, LEG, l.bend ?? -1);
  const toe = l.toe ?? [27, 6];
  return (
    tube([end, [end[0] + toe[0], end[1] + toe[1]]], 13, far ? C.shoeFar : C.shoe) +
    tube([hip, mid, end], 21, far ? C.skinFar : C.skin) +
    tube([hip, mix(hip, mid, 0.72)], 27, far ? C.shortsFar : C.shorts)
  );
}

function arm(shoulder, a, far) {
  const { mid, end } = joint(shoulder, a.hand, ARM, a.bend ?? 1);
  return tube([shoulder, mid, end], 15, far ? C.skinFar : C.skin) + disc(end[0], end[1], 9, far ? C.skinFar : C.skin);
}

function head([x, y], tilt = 0) {
  return (
    `<g transform="translate(${r(x)} ${r(y)}) rotate(${tilt})">${disc(0, 0, 22, C.skin)}` +
    `<path d="M14 -17 A22 22 0 1 0 -15 16 C-13 4 -6 -6 14 -17Z" fill="${C.hair}" stroke="${C.line}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<circle cx="11" cy="-1" r="2.4" fill="${C.line}"/></g>`
  );
}

/** p: hip, chest (optional bend in the spine), shoulder, head, tilt, near/far legs and arms, and gear at three depths. */
function figure(p) {
  const spine = p.chest ? [p.hip, p.chest, p.shoulder] : [p.hip, p.shoulder];
  return [
    p.back ?? "",
    p.armFar ? arm(p.shoulder, p.armFar, true) : "",
    leg(p.hip, p.legFar, true),
    tube([p.shoulder, mix(p.shoulder, p.head, 0.6)], 13, C.skin),
    tube(spine, 40, C.shirt),
    head(p.head, p.tilt),
    leg(p.hip, p.legNear, false),
    p.middle ?? "",
    arm(p.shoulder, p.armNear, false),
    p.front ?? "",
  ].join("");
}

/** `view` crops closer for moves on the floor; it keeps the 3:2 shape of the photos. */
const svg = (body, view = "0 0 640 427") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}"><rect width="640" height="427" fill="#e6eaff"/><rect y="${FLOOR}" width="640" height="${427 - FLOOR}" fill="#c9d1f7"/>${body}</svg>\n`;

const mat = (x, w) => box(x, FLOOR - 8, w, 10, C.shirt, 5);

// Landmine: one end of the bar is anchored on the floor, so the held end moves on an arc.
const ANCHOR = [585, 362];
const BAR = 372;
function landmine(towards) {
  const d = Math.hypot(towards[0] - ANCHOR[0], towards[1] - ANCHOR[1]);
  const at = (len) => [ANCHOR[0] + ((towards[0] - ANCHOR[0]) / d) * len, ANCHOR[1] + ((towards[1] - ANCHOR[1]) / d) * len];
  return {
    hand: at(BAR),
    gear:
      box(560, 360, 52, 16, C.dark) +
      tube([ANCHOR, at(BAR - 62)], 6, C.steel) +
      tube([at(BAR - 62), at(BAR + 10)], 11, C.steel) +
      plate(at(BAR - 56), towards, d),
  };
}
/** A weight plate seen from the side, square to the bar. */
function plate([x, y], towards, d) {
  const n = [-(towards[1] - ANCHOR[1]) / d, (towards[0] - ANCHOR[0]) / d];
  return tube([[x - n[0] * 30, y - n[1] * 30], [x + n[0] * 30, y + n[1] * 30]], 11, C.dark);
}

const birdDog = (end) => {
  const hip = [250, 268];
  const shoulder = [350, 250];
  return figure({
    back: mat(120, 420),
    hip, shoulder, head: [393, 238], tilt: 25,
    armFar: end ? { hand: [461, 240], bend: -1 } : { hand: [364, 361], bend: 1 },
    legFar: { foot: [186, 356], toe: [-20, 4], bend: -1 },
    armNear: { hand: [350, 361.5], bend: 1 },
    legNear: end ? { foot: [93, 262], toe: [-2, 24], bend: 1 } : { foot: [172, 356], toe: [-20, 4], bend: -1 },
  });
};

const curlUp = (end) =>
  figure({
    back: mat(80, 460),
    hip: [285, 346],
    chest: [335, 346],
    shoulder: end ? [382, 326] : [386, 346],
    head: end ? [424, 302] : [430, 342],
    tilt: end ? -62 : -88,
    legFar: { foot: [128, 354], toe: [-6, -22], bend: 1 },
    legNear: { foot: [206, 358], toe: [-22, 4], bend: 1 },
    armNear: { hand: [312, 360], bend: 1 },
  });

const suitcaseCarry = (end) => {
  const hand = [312, 226];
  const bell =
    tube([[hand[0] - 26, hand[1] + 2], [hand[0] + 26, hand[1] + 2]], 6, C.steel) +
    box(hand[0] - 46, hand[1] - 16, 22, 36, C.dark) +
    box(hand[0] + 24, hand[1] - 16, 22, 36, C.dark);
  const front = { foot: [356, 356], bend: -1 };
  const behind = { foot: [252, 348], toe: [20, 14], bend: -1 };
  return figure({
    hip: [306, 212], shoulder: [308, 112], head: [314, 62],
    armFar: end ? { hand: [364, 200], bend: 1 } : { hand: [246, 196], bend: 1 },
    legFar: end ? behind : front,
    legNear: end ? front : behind,
    middle: bell,
    armNear: { hand, bend: 1 },
  });
};

const armBike = (end) => {
  const hub = [352, 186];
  const near = end ? [hub[0] - 16, hub[1] + 18] : [hub[0] + 6, hub[1] - 23];
  const far = [2 * hub[0] - near[0], 2 * hub[1] - near[1]];
  return figure({
    back:
      tube([[250, 312], [250, 366]], 16, C.steel) + tube([[205, 368], [470, 368]], 12, C.dark) +
      box(208, 294, 92, 18, C.pad) + box(203, 188, 18, 100, C.pad, 9) +
      tube([[440, 362], [440, 190], [352, 186]], 16, C.steel) + box(412, 146, 60, 38, C.dark),
    hip: [252, 278], shoulder: [260, 178], head: [268, 128],
    armFar: { hand: far, bend: 1 },
    legFar: { foot: [346, 352], bend: -1 },
    legNear: { foot: [330, 354], bend: -1 },
    middle: disc(hub[0], hub[1], 34, C.shirt) + tube([near, far], 7, C.steel) + disc(hub[0], hub[1], 7, C.dark),
    armNear: { hand: near, bend: 1 },
  });
};

const bandPulldown = (end) => {
  const hand = end ? [318, 186] : [322, 76];
  const top = [384, 26];
  return figure({
    back: tube([[450, 366], [450, 22], [384, 22]], 14, C.steel) + tube([[400, 368], [500, 368]], 12, C.dark) + box(216, 300, 110, 74, C.pad),
    hip: [272, 280], shoulder: [274, 180], head: [282, 130],
    armFar: { hand: [hand[0] + 12, hand[1]], bend: 1 },
    legFar: { foot: [362, 352], bend: -1 },
    legNear: { foot: [348, 354], bend: -1 },
    middle: line([top, [hand[0] + 12, hand[1]]], end ? 4 : 7, C.band) + line([top, hand], end ? 4 : 7, C.band) + disc(top[0], top[1], 8, C.dark),
    armNear: { hand, bend: 1 },
  });
};

const gluteDrive = (end) => {
  const hip = end ? [304, 252] : [322, 318];
  const over = [hip[0] + 6, hip[1] - 28];
  const pivot = [540, 336];
  return figure({
    back:
      tube([[150, 368], [580, 368]], 12, C.dark) + tube([[440, 284], [440, 362]], 16, C.steel) + tube([[540, 336], [540, 362]], 14, C.steel) +
      box(168, 354, 86, 12, C.pad) + tube([[402, 286], [474, 268]], 24, C.pad) +
      tube([pivot, [530, over[1] - 14], over], 9, C.steel) + disc(530, over[1] - 14, 26, C.dark) + disc(530, over[1] - 14, 6, C.steel),
    hip, shoulder: end ? [404, 248] : [404, 258], head: end ? [452, 234] : [446, 226], tilt: end ? -75 : -45,
    legFar: { foot: [232, 342], toe: [-22, 4], bend: 1 },
    legNear: { foot: [220, 343], toe: [-22, 4], bend: 1 },
    middle: tube([[over[0] - 6, over[1]], [over[0] + 8, over[1]]], 20, C.pad),
    armNear: { hand: [hip[0] + 34, hip[1] - 26], bend: 1 },
  });
};

const landmineSquat = (end) => {
  const { hand, gear } = landmine(end ? [252, 220] : [294, 126]);
  const shoulder = end ? [212, 200] : [246, 104];
  return figure({
    back: box(106, 312, 100, 16, C.pad) + tube([[122, 330], [122, 366]], 9, C.steel) + tube([[190, 330], [190, 366]], 9, C.steel),
    hip: end ? [172, 291] : [240, 203], shoulder, head: end ? [230, 151] : [254, 54], tilt: end ? 6 : 0,
    armFar: { hand: [hand[0] + 6, hand[1] - 4], bend: 1 },
    legFar: { foot: [262, 356], bend: -1 },
    legNear: { foot: [244, 358], bend: -1 },
    middle: gear,
    armNear: { hand, bend: 1 },
  });
};

const landminePress = (end) => {
  const { hand, gear } = landmine(end ? [340, 96] : [282, 158]);
  return figure({
    back: mat(170, 130),
    hip: [240, 280], shoulder: end ? [250, 181] : [244, 180], head: end ? [262, 132] : [254, 130],
    armFar: { hand: [262, 268], bend: 1 },
    legFar: { foot: [330, 356], bend: -1 },
    legNear: { foot: [160, 358], toe: [-14, 10], bend: -1 },
    middle: gear,
    armNear: { hand, bend: 1 },
  });
};

// Both feet stay on the floor (FB-063); the free photos have the back foot on a bench, which is harder.
const splitSquat = (end) => {
  const drop = end ? 52 : 0;
  const hand = [298, 234 + drop];
  const bell =
    tube([[hand[0] - 26, hand[1] + 2], [hand[0] + 26, hand[1] + 2]], 6, C.steel) +
    box(hand[0] - 46, hand[1] - 14, 20, 32, C.dark) +
    box(hand[0] + 26, hand[1] - 14, 20, 32, C.dark);
  return figure({
    hip: [292, 224 + drop], shoulder: [294, 124 + drop], head: [301, 74 + drop],
    legFar: { foot: [204, 350], toe: [16, 18], bend: -1 },
    legNear: { foot: [360, 356], bend: -1 },
    middle: bell,
    armNear: { hand, bend: 1 },
  });
};

// Calf raises. The ball of the foot stays put; the heel goes from the floor (or below a step) to high.
const heel = (x, up, floor = 356) => (up ? { foot: [x + 9, floor - 24], toe: [18, 29] } : { foot: [x, floor], toe: [27, 6] });
const wall = box(420, 40, 22, FLOOR - 40, C.pad, 4);

const standingCalf = ({ oneLeg = false, weight = false } = {}) => (end) => {
  const lift = end ? 24 : 0;
  const x = end ? 306 : 300;
  const hand = [x - 2, 226 - lift];
  const bell = tube([[hand[0] - 24, hand[1] + 2], [hand[0] + 24, hand[1] + 2]], 6, C.steel) + box(hand[0] - 42, hand[1] - 14, 20, 32, C.dark) + box(hand[0] + 22, hand[1] - 14, 20, 32, C.dark);
  const onWall = { hand: [412, 142 - lift], bend: 1 };
  return figure({
    back: wall,
    hip: [x, 200 - lift], shoulder: [x + 2, 100 - lift], head: [x + 8, 50 - lift],
    armFar: weight ? onWall : { hand: [410, 150 - lift], bend: 1 },
    legFar: oneLeg ? { foot: [x - 62, 292 - lift], toe: [-8, 27], bend: -1 } : { ...heel(312, end), bend: -1 },
    legNear: { ...heel(296, end), bend: -1 },
    middle: weight ? bell : "",
    armNear: weight ? { hand, bend: 1 } : onWall,
  });
};

const seatedCalf = (end) => {
  const lift = end ? 22 : -10;
  const knee = [352, 262 - lift];
  const foot = end ? { foot: [357, 318], toe: [20, 25] } : { foot: [350, 346], toe: [28, -4] };
  return figure({
    back:
      tube([[190, 368], [520, 368]], 12, C.dark) + tube([[250, 312], [250, 366]], 16, C.steel) + box(204, 296, 96, 18, C.pad) +
      box(364, 350, 46, 18, C.dark),
    hip: [262, 276], shoulder: [268, 176], head: [276, 126],
    armFar: { hand: [knee[0] + 8, knee[1] - 40], bend: 1 },
    legFar: { ...foot, bend: -1 },
    legNear: { ...foot, bend: -1 },
    middle:
      tube([[490, 362], [490, 262], [knee[0], knee[1] - 24]], 10, C.steel) + disc(470, 252 - lift / 3, 26, C.dark) + disc(470, 252 - lift / 3, 6, C.steel) +
      tube([[knee[0] - 22, knee[1] - 20], [knee[0] + 8, knee[1] - 20]], 18, C.pad),
    armNear: { hand: [knee[0] - 4, knee[1] - 38], bend: 1 },
  });
};

const legPressCalf = (end) => {
  const push = end ? 20 : 0;
  const at = [425 + push, 166 - push * 0.6];
  const toe = end ? [16, -22] : [-6, -28];
  const foot = [at[0] - 14 - toe[0], at[1] + 12 - toe[1]];
  return figure({
    back:
      tube([[130, 368], [560, 368]], 12, C.dark) + tube([[330, 366], [540, 110]], 12, C.steel) + tube([[210, 330], [210, 366]], 16, C.steel) +
      tube([[262, 326], [160, 210]], 24, C.pad) + box(196, 318, 100, 18, C.pad) +
      tube([[at[0] - 46, at[1] - 56], [at[0] + 8, at[1] + 32]], 16, C.dark) + tube([[at[0] - 14, at[1] - 4], [at[0] + 22, at[1] + 30 - push]], 10, C.steel),
    hip: [272, 290], shoulder: [204, 214], head: [184, 168], tilt: -22,
    armFar: { hand: [286, 306], bend: -1 },
    legFar: { foot, toe, bend: -1 },
    legNear: { foot, toe, bend: -1 },
    armNear: { hand: [276, 312], bend: -1 },
  });
};

// Toe raises (FB-068). The heels stay put, the toes come up.
const toes = (up) => ({ toe: up ? [23, -17] : [27, 6], bend: -1 });

const wallToeRaise = (end) =>
  figure({
    back: box(240, 40, 22, FLOOR - 40, C.pad, 4),
    hip: [286, 208], shoulder: [286, 108], head: [294, 58],
    armFar: { hand: [300, 216], bend: 1 },
    legFar: { foot: [352, 356], ...toes(end) },
    legNear: { foot: [336, 356], ...toes(end) },
    armNear: { hand: [284, 218], bend: 1 },
  });

const seatedToeRaise = (end) =>
  figure({
    back: tube([[250, 312], [250, 366]], 16, C.steel) + box(204, 296, 110, 18, C.pad),
    hip: [262, 276], shoulder: [266, 176], head: [274, 126],
    armFar: { hand: [342, 256], bend: 1 },
    legFar: { foot: [356, 356], ...toes(end) },
    legNear: { foot: [340, 356], ...toes(end) },
    armNear: { hand: [330, 258], bend: 1 },
  });

const drawings = {
  Drawing_Wall_Toe_Raise: [wallToeRaise],
  Drawing_Seated_Toe_Raise: [seatedToeRaise],
  Drawing_Standing_Calf_Raise: [standingCalf()],
  Drawing_Single_Leg_Calf_Raise: [standingCalf({ oneLeg: true })],
  Drawing_Dumbbell_Calf_Raise: [standingCalf({ weight: true })],
  Drawing_Seated_Calf_Raise: [seatedCalf],
  Drawing_Leg_Press_Calf_Raise: [legPressCalf],
  Drawing_Bird_Dog: [birdDog, "60 110 450 300"],
  Drawing_Curl_Up: [curlUp, "85 160 405 270"],
  Drawing_Suitcase_Carry: [suitcaseCarry],
  Drawing_Arm_Bike: [armBike],
  Drawing_Band_Pulldown: [bandPulldown],
  Drawing_Glute_Drive: [gluteDrive],
  Drawing_Landmine_Squat: [landmineSquat],
  Drawing_Landmine_Press: [landminePress],
  Drawing_Split_Squat: [splitSquat],
};

for (const [name, [draw, view]] of Object.entries(drawings)) {
  mkdirSync(join(OUT, name), { recursive: true });
  writeFileSync(join(OUT, name, "0.svg"), svg(draw(false), view));
  writeFileSync(join(OUT, name, "1.svg"), svg(draw(true), view));
}
