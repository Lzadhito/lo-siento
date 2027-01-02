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

// The workout packages' moves with no free photo (openspec more-packages).
const dumbbell = ([x, y]) => tube([[x - 26, y + 2], [x + 26, y + 2]], 6, C.steel) + box(x - 46, y - 14, 20, 32, C.dark) + box(x + 26, y - 14, 20, 32, C.dark);

const boxPickup = (end) => {
  const hand = end ? [316, 226] : [366, 282];
  return figure({
    back: box(330, 300, 130, 75, C.pad),
    hip: end ? [300, 212] : [252, 256],
    shoulder: end ? [302, 112] : [336, 202],
    head: end ? [310, 62] : [376, 172],
    tilt: end ? 0 : 20,
    armFar: { hand: [hand[0] + 6, hand[1] - 2], bend: 1 },
    legFar: { foot: [318, 356], bend: -1 },
    legNear: { foot: [300, 358], bend: -1 },
    middle: dumbbell(hand),
    armNear: { hand, bend: 1 },
  });
};

const frontHugCarry = (end) => {
  const front = { foot: [356, 356], bend: -1 };
  const behind = { foot: [252, 348], toe: [20, 14], bend: -1 };
  return figure({
    hip: [306, 212], shoulder: [306, 112], head: [312, 62],
    armFar: { hand: [362, 150], bend: 1 },
    legFar: end ? behind : front,
    legNear: end ? front : behind,
    middle: box(322, 112, 48, 72, C.dark, 16),
    armNear: { hand: [356, 166], bend: 1 },
  });
};

const sideLunge = (end) =>
  figure({
    hip: end ? [368, 262] : [310, 214],
    shoulder: end ? [380, 164] : [312, 114],
    head: end ? [390, 115] : [320, 64],
    armFar: { hand: end ? [444, 196] : [354, 176], bend: 1 },
    legFar: { foot: [388, 356], bend: -1 },
    legNear: { foot: [228, 356], toe: [-27, 6], bend: 1 },
    armNear: { hand: end ? [436, 204] : [346, 184], bend: 1 },
  });

const floorGetUp = (end) =>
  end
    ? figure({
        back: mat(130, 380),
        hip: [250, 340], shoulder: [236, 242], head: [242, 192],
        armFar: { hand: [318, 300], bend: 1 },
        legFar: { foot: [394, 356], toe: [-6, -22], bend: 1 },
        legNear: { foot: [380, 358], toe: [-6, -22], bend: 1 },
        armNear: { hand: [312, 306], bend: 1 },
      })
    : figure({
        back: mat(130, 380),
        hip: [306, 212], shoulder: [308, 112], head: [314, 62],
        armFar: { hand: [318, 222], bend: 1 },
        legFar: { foot: [324, 356], bend: -1 },
        legNear: { foot: [306, 358], bend: -1 },
        armNear: { hand: [304, 224], bend: 1 },
      });

const assistedPullup = (end) => {
  const lift = end ? 52 : 0;
  const bar = [344, 62];
  const knee = [330, 320 - lift];
  return figure({
    back: tube([[470, 368], [470, 40]], 16, C.steel) + tube([[470, 62], [344, 62]], 10, C.steel) + tube([[470, knee[1] + 22], [330, knee[1] + 22]], 10, C.steel) + tube([[180, 368], [520, 368]], 12, C.dark),
    hip: [300, 248 - lift], shoulder: [308, 150 - lift], head: [304, 102 - lift],
    armFar: { hand: [bar[0] + 10, bar[1]], bend: 1 },
    legFar: { foot: [262, 330 - lift], toe: [-18, 18], bend: -1 },
    legNear: { foot: [250, 328 - lift], toe: [-18, 18], bend: -1 },
    middle: box(286, knee[1] + 6, 84, 16, C.pad),
    armNear: { hand: bar, bend: 1 },
    front: disc(bar[0], bar[1], 8, C.dark),
  });
};

// Lying on one side, seen from above the mat: the top arm opens from in front to behind.
const openBook = (end) =>
  figure({
    back: mat(100, 440),
    hip: [300, 340], shoulder: [202, 338], head: [158, 334], tilt: -90,
    armFar: { hand: [252, 362], bend: 1 },
    legFar: { foot: [356, 352], toe: [6, 20], bend: -1 },
    legNear: { foot: [348, 356], toe: [6, 20], bend: -1 },
    armNear: { hand: end ? [112, 300] : [272, 350], bend: -1 },
  });

// Seen from the front, because the arm goes out to the side. The cable runs low from the far side.
const cableLateralRaise = (end) => {
  const near = end ? [[214, 152], [152, 146]] : [[276, 186], [296, 236]];
  const hand = near[1];
  return [
    tube([[520, 368], [520, 60]], 16, C.steel) + tube([[470, 368], [560, 368]], 12, C.dark) + disc(520, 350, 10, C.dark),
    line([[520, 350], hand], 5, C.band),
    tube([[300, 232], [284, 300], [280, 362]], 23, C.skin) + tube([[340, 232], [356, 300], [360, 362]], 23, C.skin),
    tube([[300, 232], [290, 270]], 29, C.shorts) + tube([[340, 232], [350, 270]], 29, C.shorts),
    tube([[280, 364], [262, 368]], 13, C.shoe) + tube([[360, 364], [378, 368]], 13, C.shoe),
    tube([[320, 232], [320, 130]], 62, C.shirt),
    tube([[352, 132], [372, 188], [376, 238]], 15, C.skin) + disc(376, 240, 9, C.skin),
    tube([[288, 134], ...near], 15, C.skin) + disc(hand[0], hand[1], 9, C.skin),
    disc(320, 76, 24, C.skin),
    `<path d="M296 74 A24 24 0 0 1 344 74 C330 62 310 62 296 74Z" fill="${C.hair}" stroke="${C.line}" stroke-width="2.5"/>`,
    disc(312, 80, 2.4, C.line) + disc(328, 80, 2.4, C.line),
  ].join("");
};

// Hips high, hands and feet on the floor: the head goes down between the hands.
const pikePushup = (end) => {
  const hip = end ? [270, 210] : [262, 190];
  const shoulder = end ? [356, 290] : [338, 262];
  const hand = [412, 362];
  return figure({
    back: mat(110, 420),
    hip, shoulder, head: end ? [396, 332] : [374, 300], tilt: end ? 60 : 40,
    armFar: { hand: [hand[0] + 14, hand[1]], bend: 1 },
    legFar: { foot: [184, 356], toe: [18, 12], bend: -1 },
    legNear: { foot: [170, 358], toe: [18, 12], bend: -1 },
    armNear: { hand, bend: 1 },
  });
};

// Hands on the bench behind, feet on the floor: the easier dip. The free photo has the feet up on a box.
const benchDip = (end) => {
  const drop = end ? 54 : 0;
  const hand = [234, 268];
  return figure({
    back: box(132, 276, 112, 18, C.pad) + box(146, 294, 14, FLOOR - 294, C.steel, 3) + box(218, 294, 14, FLOOR - 294, C.steel, 3),
    hip: [270, 260 + drop], shoulder: [252, 162 + drop], head: [258, 112 + drop],
    armFar: { hand: [hand[0] - 12, hand[1]], bend: 1 },
    legFar: { foot: [392, 362], bend: -1 },
    legNear: { foot: [406, 364], bend: -1 },
    armNear: { hand, bend: 1 },
  });
};

const drawings = {
  Drawing_Pike_Pushup: [pikePushup],
  Drawing_Bench_Dip: [benchDip],
  Drawing_Cable_Lateral_Raise: [cableLateralRaise],
  Drawing_Box_Pickup: [boxPickup],
  Drawing_Front_Hug_Carry: [frontHugCarry],
  Drawing_Side_Lunge: [sideLunge],
  Drawing_Floor_Get_Up: [floorGetUp],
  Drawing_Assisted_Pullup: [assistedPullup],
  Drawing_Open_Book: [openBook, "60 170 450 250"],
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
