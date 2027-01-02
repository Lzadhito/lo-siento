import { avatarSrc } from "../../content/avatars";
import { crownOf } from "../../content/crowns";
import * as copy from "./copy";
import type { Medal, Story } from "./storyData";

/** The picture is drawn on a 360 x 640 grid and saved three times that: 1080 x 1920, an Instagram story. */
const SCALE = 3;
const INK = "#142450";
const LINE = "#1d2550";
const DISPLAY = '"Lilita One"';
const TEXT = '"Nunito Variable"';

export type Who = { avatar: string | null | undefined; letter: string };

type Ctx = CanvasRenderingContext2D;

/** Loads a bundled picture; works offline. Null if it can't be loaded, and the card is drawn without it. */
const load = (src: string | undefined): Promise<HTMLImageElement | null> =>
  src
    ? new Promise((done) => {
        const img = new Image();
        img.onload = () => done(img);
        img.onerror = () => done(null);
        img.src = src;
      })
    : Promise.resolve(null);

function shape(ctx: Ctx, d: string, fill: string, stroke?: number) {
  const path = new Path2D(d);
  ctx.fillStyle = fill;
  ctx.fill(path);
  if (!stroke) return;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = stroke;
  ctx.stroke(path);
}

function circle(ctx: Ctx, x: number, y: number, r: number, fill: string | null, stroke?: string, width = 0) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

/** Centered text in the largest size up to `size` that fits. */
function write(ctx: Ctx, text: string, x: number, y: number, size: number, width = 320, font = DISPLAY, color = INK) {
  ctx.fillStyle = color;
  const set = (px: number) => (ctx.font = `${font === TEXT ? 800 : 400} ${px}px ${font}`);
  set(size);
  const wide = ctx.measureText(text).width;
  if (wide > width) set((size * width) / wide);
  ctx.fillText(text, x, y);
}

/** White letters with a thick dark edge and a small drop. */
function headline(ctx: Ctx, text: string, x: number, y: number, size: number, width = 320) {
  ctx.font = `400 ${size}px ${DISPLAY}`;
  const px = Math.min(size, (size * width) / ctx.measureText(text).width);
  ctx.font = `400 ${px}px ${DISPLAY}`;
  ctx.strokeStyle = INK;
  ctx.lineWidth = px * 0.2;
  ctx.strokeText(text, x, y + px * 0.07);
  ctx.strokeText(text, x, y);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text, x, y);
}

function box(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const round = (dy: number, fill: string) => {
    ctx.beginPath();
    ctx.roundRect(x, y + dy, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  round(5, INK);
  round(0, "#f6fbff");
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function land(ctx: Ctx) {
  ctx.fillStyle = "#bfe3f7";
  ctx.fillRect(0, 0, 360, 640);
  const cloud = (x: number, y: number, s: number, alpha: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.globalAlpha = alpha;
    shape(ctx, "M32 46Q22 34 36 30Q42 16 56 24Q72 18 74 32Q86 38 76 46Z", "#ffffff");
    ctx.restore();
  };
  cloud(-14, 190, 0.9, 1);
  cloud(282, 205, 0.8, 0.8);
  shape(ctx, "M0 372Q90 330 190 356T360 336V640H0Z", "#c2ecab");
  shape(ctx, "M0 425Q120 392 240 412T360 400V640H0Z", "#a7e08c");
}

function me(ctx: Ctx, who: Who, img: HTMLImageElement | null, crown: HTMLImageElement | null) {
  const [x, y, d] = [180, 132, 76];
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = LINE;
  ctx.beginPath();
  ctx.ellipse(x, y + d / 2 + 2, d * 0.42, d * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  circle(ctx, x, y, d / 2, "#f6fbff");
  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, d / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, x - d / 2, y - d / 2, d, d);
    ctx.restore();
  } else write(ctx, who.letter, x, y + 13, 38);
  circle(ctx, x, y, d / 2, null, LINE, 3);
  const w = d * 0.72;
  if (crown) ctx.drawImage(crown, x - w / 2, y - d / 4 - w * 0.76, w, (w * 222) / 292);
}

function medal(ctx: Ctx, m: Medal, x: number, y: number, r: number, captionY: number) {
  shape(ctx, `M${x - r * 0.55} ${y + r * 0.5}L${x - r * 0.7} ${y + r * 1.5}L${x} ${y + r * 1.15}L${x + r * 0.7} ${y + r * 1.5}L${x + r * 0.55} ${y + r * 0.5}Z`, "#ff7d6b", 3.5);
  circle(ctx, x, y, r, "#ffcf4d", LINE, Math.max(3.5, r * 0.07));
  circle(ctx, x, y, r * 0.78, null, "rgba(255,255,255,0.65)", r * 0.06);
  write(ctx, m.big, x, y + r * (m.small ? 0.16 : 0.3), r * (m.small ? 0.72 : 0.86), r * 1.4);
  if (m.small) write(ctx, m.small, x, y + r * 0.5, r * 0.32, r * 1.4, TEXT);
  write(ctx, m.title, x, captionY, 15.5, 112);
  write(ctx, m.line, x, captionY + 18, 13, 112, TEXT);
}

/** The biggest in the middle, then left, then right. */
function medals(ctx: Ctx, wins: Medal[]) {
  const y = 284;
  const side = (m: Medal, x: number) => medal(ctx, m, x, y - 8, 42, y + 68);
  const [first, second, third] = wins;
  if (first) medal(ctx, first, 180, y, 56, y + 106);
  if (second) side(second, 66);
  if (third) side(third, 294);
}

function flame(ctx: Ctx, x: number, y: number, k: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  shape(ctx, "M0 -30C4 -16 20 -10 20 8C20 22 11 30 0 30C-11 30 -20 22 -20 8C-20 -2 -14 -6 -11 -14C-8 -8 -5 -7 -3 -9C-4 -18 -3 -24 0 -30Z", "#ff9d4d", 4.5);
  shape(ctx, "M0 2C3 8 9 10 9 17C9 23 5 26 0 26C-5 26 -9 23 -9 17C-9 11 -3 9 0 2Z", "#ffe996");
  ctx.restore();
}

function week(ctx: Ctx, on: boolean[], x: number, y: number) {
  [..."MTWTFSS"].forEach((d, i) => {
    circle(ctx, x + i * 27, y, 10.5, on[i] ? "#ffcf4d" : "#ffffff", INK, 2.5);
    write(ctx, d, x + i * 27, y + 4, 11, 20, TEXT, on[i] ? INK : "#8a95ad");
  });
}

export function drawStory(ctx: Ctx, story: Story, who: Who, img: HTMLImageElement | null, crown: HTMLImageElement | null): void {
  ctx.save();
  ctx.scale(SCALE, SCALE);
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  land(ctx);
  me(ctx, who, img, crown);
  const won = story.wins.length > 0;
  headline(ctx, won ? copy.storyWins : copy.storySteady, 180, 214, 36);
  if (won) {
    medals(ctx, story.wins);
    box(ctx, 22, 418, 316, 80, 24);
    flame(ctx, 50, 448, 0.62);
    write(ctx, String(story.streak), 84, 460, 32, 40);
    write(ctx, copy.storyStreak, 80, 484, 14, 100);
    week(ctx, story.weeks[0]!, 150, 444);
    week(ctx, story.weeks[1]!, 150, 473);
  } else {
    // Nothing new today: the streak is the picture.
    flame(ctx, 134, 302, 1.75);
    headline(ctx, String(story.streak), 222, 338, 110, 130);
    write(ctx, copy.storyStreak, 180, 388, 21);
    box(ctx, 66, 418, 228, 80, 24);
    week(ctx, story.weeks[0]!, 99, 444);
    week(ctx, story.weeks[1]!, 99, 473);
  }
  write(ctx, story.stats, 180, 527, 14.5, 320, TEXT);
  ctx.font = `400 15px ${DISPLAY}`;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.strokeText(copy.storySite, 180, 556);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(copy.storySite, 180, 556);
  ctx.restore();
}

/** The picture as a PNG file, from the app's own fonts and art, so it works offline. */
export async function renderStory(canvas: HTMLCanvasElement, story: Story, who: Who): Promise<File> {
  await Promise.all([document.fonts.load(`400 36px ${DISPLAY}`), document.fonts.load(`800 14px ${TEXT}`)]);
  const [img, crown] = await Promise.all([load(avatarSrc(who.avatar)), load(crownOf(story.crown)?.src)]);
  canvas.width = 360 * SCALE;
  canvas.height = 640 * SCALE;
  drawStory(canvas.getContext("2d")!, story, who, img, crown);
  const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/png"));
  return new File([blob], "side-quest-workout.png", { type: "image/png" });
}
