import type { Squares } from "../../domain/consistency/shareSummary";

/** FB-053, FB-067: what goes on the shared picture. No name, body weight, food or notes. */
export type ShareCard = {
  /** "Since 2 Nov 2026". */
  when: string;
  big: string;
  bigLabel: string;
  squares: Squares;
  /** Says what a square is, when that isn't clear from the picture. */
  squareNote: string | null;
  /** Up to three. */
  stats: { value: string; label: string }[];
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
  panel(ctx, 80, top, CARD_W - 160, 1040);
  ctx.fillStyle = INK;
  write(ctx, card.when, CARD_W / 2, top + 95, 46, TEXT, INNER);
  write(ctx, card.big, CARD_W / 2, top + 280, 200, DISPLAY, INNER);
  write(ctx, card.bigLabel, CARD_W / 2, top + 350, 60, DISPLAY, INNER);
  const gridTop = top + 400;
  const gridBottom = top + (card.stats.length > 0 ? 800 : 960);
  drawSquares(ctx, card.squares, gridTop, gridBottom - (card.squareNote ? 50 : 0));
  if (card.squareNote) write(ctx, card.squareNote, CARD_W / 2, gridBottom, 32, TEXT, INNER);
  const each = INNER / Math.max(1, card.stats.length);
  card.stats.forEach((s, i) => {
    const x = (CARD_W - INNER) / 2 + each * (i + 0.5);
    write(ctx, s.value, x, top + 915, 84, DISPLAY, each - 30);
    write(ctx, s.label, x, top + 970, 38, TEXT, each - 30);
  });
}

/** Width inside the panel. */
const INNER = 820;

function drawSquares(ctx: CanvasRenderingContext2D, s: Squares, top: number, bottom: number) {
  const head = s.kind === "month" ? 50 : 0;
  const pitch = Math.min(INNER / s.cols, (bottom - top - head) / s.rows, 90);
  const size = pitch * 0.82;
  const left = (CARD_W - pitch * s.cols) / 2;
  const y0 = (top + bottom + head - pitch * s.rows) / 2;
  if (head) [..."MTWTFSS"].forEach((d, i) => write(ctx, d, left + pitch * (i + 0.5), y0 - 14, 34, TEXT, pitch));
  s.on.forEach((on, i) => {
    ctx.beginPath();
    ctx.roundRect(left + (i % s.cols) * pitch + (pitch - size) / 2, y0 + Math.floor(i / s.cols) * pitch + (pitch - size) / 2, size, size, size * 0.24);
    ctx.fillStyle = on ? "#c9ef93" : "#dcebf6";
    ctx.fill();
    if (!on) return;
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(3, size * 0.1);
    ctx.stroke();
  });
  ctx.fillStyle = INK;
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

/** Centered text in the largest font up to `size` that fits. */
function write(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, font: string, width: number) {
  ctx.font = `700 ${size}px ${font}`;
  const wide = ctx.measureText(text).width;
  if (wide > width) ctx.font = `700 ${Math.floor((size * width) / wide)}px ${font}`;
  ctx.fillText(text, x, y);
}

/** The picture as a PNG file. Waits for the app's own fonts, which are bundled, so it works offline. */
export async function renderCard(canvas: HTMLCanvasElement, card: ShareCard, name = "side-quest-progress.png"): Promise<File> {
  await Promise.all([document.fonts.load(`700 92px ${DISPLAY}`), document.fonts.load(`700 46px ${TEXT}`)]);
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  drawCard(canvas.getContext("2d")!, card);
  const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/png"));
  return new File([blob], name, { type: "image/png" });
}
