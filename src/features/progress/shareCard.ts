import { axisTicks } from "../../domain/progression/weightHistory";

/** FB-053: what goes on the shared picture. No name, food or notes; body weight only when the person picks it. */
export type ShareCard = {
  /** The big line: "12 workouts so far". */
  headline: string;
  /** Left out until there is a complete week to show. */
  streak: string | null;
  chart: { title: string; unit: string; days: { day: string; value: number; label: string }[] } | null;
};

/** The size of an Instagram story. */
export const CARD_W = 1080;
export const CARD_H = 1920;

const INK = "#0f1f46";
const DISPLAY = '"Lilita One"';
const TEXT = '"Nunito Variable"';

/** Draws the card in the app's light look, whatever theme is on. Main content stays clear of the story's own top and bottom bars. */
export function drawCard(ctx: CanvasRenderingContext2D, card: ShareCard): void {
  ctx.fillStyle = "#bfe3f9";
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.strokeStyle = "#cfeafa";
  ctx.lineWidth = 50;
  for (let x = -CARD_H; x < CARD_W + 100; x += 141) line(ctx, [[x, CARD_H], [x + CARD_H, 0]]);

  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.font = `120px ${DISPLAY}`;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 28;
  ctx.strokeText("Side Quest", CARD_W / 2, 400);
  ctx.fillStyle = "#ffffff";
  ctx.fillText("Side Quest", CARD_W / 2, 400);

  const top = 500;
  const bottom = card.chart ? 1540 : 850;
  panel(ctx, 80, top, CARD_W - 160, bottom - top);
  ctx.fillStyle = INK;
  fit(ctx, card.headline, 92, DISPLAY, CARD_W - 260);
  ctx.fillText(card.headline, CARD_W / 2, top + 190);
  if (card.streak) {
    fit(ctx, card.streak, 46, TEXT, CARD_W - 260);
    ctx.fillText(card.streak, CARD_W / 2, top + 275);
  }
  if (card.chart) chart(ctx, card.chart, top + (card.streak ? 400 : 330), bottom - 90);
}

function chart(ctx: CanvasRenderingContext2D, c: NonNullable<ShareCard["chart"]>, top: number, bottom: number) {
  const first = c.days[0]!;
  const last = c.days.at(-1)!;
  ctx.fillStyle = INK;
  fit(ctx, c.title, 64, DISPLAY, CARD_W - 260);
  ctx.fillText(c.title, CARD_W / 2, top);
  const change = c.days.length > 1 ? `${first.value} to ${last.value} ${c.unit}` : `${last.value} ${c.unit}`;
  fit(ctx, change, 54, TEXT, CARD_W - 260);
  ctx.fillText(change, CARD_W / 2, top + 80);

  const left = 250;
  const right = CARD_W - 150;
  const y0 = bottom - 60;
  const y1 = top + 160;
  const ticks = axisTicks(c.days.map((d) => d.value));
  const low = ticks[0]!;
  const high = ticks.at(-1)!;
  const y = (v: number) => y0 - ((v - low) / (high - low)) * (y0 - y1);
  ctx.font = `600 36px ${TEXT}`;
  ctx.textAlign = "right";
  for (const t of ticks) {
    ctx.strokeStyle = "#d5dce8";
    ctx.lineWidth = 3;
    line(ctx, [[left, y(t)], [right, y(t)]]);
    ctx.fillText(String(t), left - 24, y(t) + 12);
  }
  const from = Date.parse(first.day);
  const span = Date.parse(last.day) - from;
  const points = c.days.map((d): [number, number] => [span === 0 ? (left + right) / 2 : left + 16 + ((Date.parse(d.day) - from) / span) * (right - left - 32), y(d.value)]);
  ctx.strokeStyle = "#2f62c4";
  ctx.fillStyle = "#2f62c4";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  line(ctx, points);
  for (const [x, py] of points.length <= 24 ? points : [points.at(-1)!]) {
    ctx.beginPath();
    ctx.arc(x, py, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = INK;
  if (span === 0) {
    ctx.textAlign = "center";
    ctx.fillText(first.label, (left + right) / 2, bottom);
  } else {
    ctx.textAlign = "left";
    ctx.fillText(first.label, left, bottom);
    ctx.textAlign = "right";
    ctx.fillText(last.label, right, bottom);
  }
}

function line(ctx: CanvasRenderingContext2D, points: [number, number][]) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
}

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h + 14, 64);
  ctx.fill();
  ctx.fillStyle = "#f7fcff";
  ctx.beginPath();
  ctx.roundRect(x + 10, y + 10, w - 20, h - 20, 54);
  ctx.fill();
}

/** The largest font up to `size` at which the text fits. */
function fit(ctx: CanvasRenderingContext2D, text: string, size: number, font: string, width: number) {
  ctx.font = `700 ${size}px ${font}`;
  const wide = ctx.measureText(text).width;
  if (wide > width) ctx.font = `700 ${Math.floor((size * width) / wide)}px ${font}`;
}

/** The picture as a PNG file. Waits for the app's own fonts, which are bundled, so it works offline. */
export async function renderCard(canvas: HTMLCanvasElement, card: ShareCard): Promise<File> {
  await Promise.all([document.fonts.load(`700 92px ${DISPLAY}`), document.fonts.load(`700 46px ${TEXT}`)]);
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  drawCard(canvas.getContext("2d")!, card);
  const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/png"));
  return new File([blob], "side-quest-progress.png", { type: "image/png" });
}
