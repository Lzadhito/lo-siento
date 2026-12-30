import { confetti, middle, moves } from "../../app/motion";
import { onRoad } from "../../domain/friends/race";

export const WALK_MS = 900;

/** One walk of both racers: shares from and to, and when it began. */
export type Walk = { from: [number, number]; to: [number, number]; began: number };
const HOPS = 4;
/** RaceRoad's drawing is this wide. */
const ROAD_WIDTH = 352;

/**
 * FB-087: both avatars walk along the road to where they are now while their bars fill. Whoever reached the castle gets
 * confetti. The card already shows the end state; this only plays the way there.
 */
export function walkRace(card: HTMLElement, { from, to, began }: Walk, over: boolean): void {
  // A frame later the card is on the page and has a size.
  requestAnimationFrame(() => {
    // A sync can redraw the card mid-walk; the new one carries on where the old one was.
    const done = performance.now() - began;
    if (done >= WALK_MS) return;
    const unit = card.clientWidth / ROAD_WIDTH;
    const bars = [...card.querySelectorAll("progress")];
    card.querySelectorAll<HTMLElement>("[data-racer]").forEach((el, i) => {
      const [start, end] = [Math.min(1, from[i]!), Math.min(1, to[i]!)];
      if (!moves(el) || start === end) return;
      const [endX, endY] = onRoad(end);
      const frames = Array.from({ length: 25 }, (_, n) => {
        const k = n / 24;
        const [x, y] = onRoad(start + (end - start) * k);
        const up = Math.abs(Math.sin(k * Math.PI * HOPS)) * 9;
        return { translate: `calc(-50% + ${(x - endX) * unit}px) calc(-66.67% + ${(y - endY - up) * unit}px)` };
      });
      const walk = el.animate(frames, { duration: WALK_MS, easing: "cubic-bezier(0.4, 0.1, 0.3, 1)" });
      walk.currentTime = done;
      if (over && end >= 1) walk.onfinish = () => el.isConnected && confetti(middle(el), 16);
      fill(bars[i], start, end, began);
    });
  });
}

/** The bar counts up with the walk. */
function fill(bar: HTMLProgressElement | undefined, start: number, end: number, began: number): void {
  if (!bar) return;
  const [first, last] = [start * bar.max, bar.value];
  const at = (t: number) => {
    const k = Math.min(1, Math.max(0, t - began) / (WALK_MS * 0.8));
    bar.value = first + (last - first) * (1 - (1 - k) ** 3);
    return k;
  };
  at(performance.now());
  const step = (t: number) => {
    if (at(t) < 1 && bar.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
