import { createEffect, createSignal, onCleanup } from "solid-js";
import { moves } from "../../app/motion";

const ROLL_MS = 380;

/**
 * FB-087: a number that rolls to its new value. The same for every amount, up or down. Without motion it is just the value.
 */
export function rolling(value: () => number | undefined, el: () => Element | undefined): () => number | undefined {
  const [shown, setShown] = createSignal<number | null>(null);
  let current: number | null = null;
  let frame = 0;
  const show = (n: number | null) => {
    current = n;
    setShown(n);
  };
  createEffect(value, (to, before) => {
    cancelAnimationFrame(frame);
    const node = el();
    const from = current ?? before;
    if (to === undefined || from === undefined || from === to || !moves(node)) return show(null);
    const places = Number.isInteger(to) && Number.isInteger(from) ? 1 : 10;
    let began: number | null = null;
    show(from);
    node.animate([{ transform: "none" }, { transform: "scale(1.09)", offset: 0.4 }, { transform: "none" }], { duration: 420, easing: "ease-out" });
    const step = (t: number) => {
      began ??= t;
      const k = Math.min(1, (t - began) / ROLL_MS);
      if (k === 1) return show(null);
      show(Math.round((from + (to - from) * (1 - (1 - k) ** 3)) * places) / places);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  });
  onCleanup(() => cancelAnimationFrame(frame));
  return () => shown() ?? value();
}
