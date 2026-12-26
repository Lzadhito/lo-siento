import { createEffect, createSignal, For } from "solid-js";
import type { JSX } from "@solidjs/web";

/**
 * FB-002: tabs on top, one full-width slide per tab below. Swipe the slides or tap a tab; both stay in step.
 * Items are ids, so logging a set (which rebuilds today's plan) never resets the slide in view.
 */
export function TabCarousel(props: { label: string; ids: string[]; /** Called with the slide that comes into view, for a carousel that is also a choice. */ onShow?: (id: string) => void; name: (id: string) => string; children: (id: string, index: () => number) => JSX.Element }) {
  const [at, setAt] = createSignal(0);
  const active = () => Math.min(at(), props.ids.length - 1);
  let track: HTMLDivElement | undefined;
  let bar: HTMLDivElement | undefined;
  /** The slide a tapped tab is scrolling to, so the slides passed on the way don't light up their tabs. */
  let target: number | null = null;

  const slideLeft = (i: number) => {
    const [first, slide] = [track?.children[0], track?.children[i]] as (HTMLElement | undefined)[];
    return first && slide ? slide.offsetLeft - first.offsetLeft : 0;
  };
  const show = (i: number) => {
    if (i === at()) return;
    setAt(i);
    const id = props.ids[i];
    if (id) props.onShow?.(id);
  };
  const go = (i: number) => {
    target = i;
    show(i);
    track?.scrollTo?.({ left: slideLeft(i), behavior: "smooth" });
  };
  const onScroll = () => {
    if (!track) return;
    const i = Math.round(track.scrollLeft / Math.max(1, slideLeft(1)));
    if (target !== null && i !== target) return;
    target = null;
    show(i);
  };
  // Keep the active tab in view inside the sideways-scrolling bar.
  createEffect(active, (i) => {
    const tab = bar?.querySelectorAll<HTMLElement>("[role=tab]")[i];
    if (bar && tab) bar.scrollTo?.({ left: tab.offsetLeft - bar.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  });

  return (
    <div class="flex flex-col gap-3">
      <div ref={bar} class="-mx-4 overflow-x-auto px-4 pb-1.5">
        <div role="tablist" aria-label={props.label} class="tabs tabs-box w-max flex-nowrap gap-1">
          <For each={props.ids}>
            {(id, i) => (
              <button
                type="button"
                role="tab"
                class={`tab whitespace-nowrap ${active() === i() ? "tab-active" : ""}`}
                aria-selected={String(active() === i()) as "true" | "false"}
                onClick={() => go(i())}
              >
                {props.name(id)}
              </button>
            )}
          </For>
        </div>
      </div>
      <div
        ref={track}
        class="carousel w-full gap-3"
        role="region"
        aria-roledescription="carousel"
        aria-label={props.label}
        onScroll={onScroll}
        onPointerDown={() => (target = null)}
      >
        <For each={props.ids}>
          {(id, i) => (
            <div class="carousel-item flex w-full flex-col gap-2" role="group" aria-roledescription="slide" aria-label={`${i() + 1} of ${props.ids.length}: ${props.name(id)}`}>
              {props.children(id, i)}
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
