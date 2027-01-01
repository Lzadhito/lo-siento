import { createSignal, For, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { Profile } from "../../data/types";
import { photosFor, type Exercise } from "../../content";
import { BackChip } from "./BackChip";
import { FullScreenPhoto } from "./FullScreenPhoto";
import type { PlanItem } from "./plan";
import { offersFor, swapGroups, swapToday } from "./swap";
import { swapCopy } from "../safety/copy";
import type { Training } from "./history";
import type { Avoid } from "../../domain/safety/safety";
import { BackClose } from "../../app/backClose";

type Props = {
  profile: Profile;
  sessionId: string;
  item: PlanItem;
  training: Training;
  kneeMode: boolean;
  restLegs?: boolean;
  avoid?: Avoid;
  /** Exercises already in today's session. */
  taken?: readonly string[];
  canMoveLater: boolean;
  onMoveLater: () => void;
  onClose: () => void;
};

/**
 * F08, FB-014: swap in a bottom sheet, no "why?" question first. The options are a full-width carousel,
 * each with its moving photo. A move that isn't back-safe is offered with a chip (RULES.md "Barbell"). Saved with reason "bored",
 * the plain "want something different" reason, since no reason is asked.
 * FB-031: rendered in a Portal. The exercise card keeps a transform from its pop animation, and a transformed
 * parent traps `position: fixed`, so inside the card the sheet opened over the card instead of the screen.
 * FB-036: the muscle group starts at the current exercise's own; another group shows that group's exercises.
 */
export function SwapDialog(props: Props) {
  const current = () => props.item.exercise;
  const limits = () => ({ kneeMode: props.kneeMode, restLegs: props.restLegs, avoid: props.avoid, taken: props.taken });
  const [picked, setPicked] = createSignal<string | null>(null);
  const group = () => picked() ?? current().pattern ?? "";
  const groups = () => swapGroups(props.training, current(), limits());
  const offers = () => offersFor(props.training, group(), current(), limits());
  const [at, setAt] = createSignal(0);
  let track: HTMLDivElement | undefined;

  async function choose(to: Exercise) {
    await swapToday(props.profile, props.sessionId, props.item.slot, to.id, "bored");
    props.onClose();
  }

  return (
    <Portal>
      <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label={`Swap ${props.item.exercise.name}`}>
        <BackClose onClose={() => props.onClose()} />
        <div class="modal-box flex flex-col gap-3 px-4 pb-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">Swap {props.item.exercise.name}</h3>
            <button type="button" class="btn btn-circle btn-ghost btn-sm" aria-label="Close" onClick={props.onClose}>
              ✕
            </button>
          </div>
          <label class="flex items-center gap-3">
            <span class="text-sm font-semibold whitespace-nowrap">Muscle group</span>
            <select
              class="select flex-1 text-base"
              onChange={(e) => {
                setPicked(e.currentTarget.value);
                setAt(0);
                if (track) track.scrollLeft = 0;
              }}
            >
              <For each={groups()}>
                {(g) => (
                  <option value={g.pattern} selected={g.pattern === group()}>
                    {g.name}
                  </option>
                )}
              </For>
            </select>
          </label>
          <Show when={offers().length > 0} fallback={<p class="text-sm">{groups().length > 1 ? swapCopy.noOffersInGroup : swapCopy.noOffers}</p>}>
            <div
              ref={track}
              class="carousel w-full gap-3 pb-1.5"
              role="region"
              aria-label="Options"
              onScroll={() => track && setAt(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)))}
            >
              <For each={offers()}>
                {(e) => {
                  const p = photosFor(e.id);
                  return (
                    <div class="carousel-item flex w-full flex-col gap-2">
                      <div class="relative w-full">
                        <div class="relative aspect-[3/2] w-full overflow-hidden rounded-box bg-base-200" role="img" aria-label={`${e.name}, moving from start to end`}>
                          <Show when={p} fallback={<span class="flex h-full items-center justify-center text-sm opacity-70">Photo coming soon</span>}>
                            <img src={p!.start} alt="" class="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
                            <img src={p!.end} alt="" class="exercise-loop-end absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
                          </Show>
                        </div>
                        <FullScreenPhoto photos={p} name={e.name} />
                      </div>
                      <p class="font-semibold">{e.name}</p>
                      <BackChip exercise={e} />
                      <p class="text-sm opacity-70">{e.why}</p>
                      <button type="button" class="btn btn-primary w-full" aria-label={`Use ${e.name}`} onClick={() => void choose(e)}>
                        Use this
                      </button>
                    </div>
                  );
                }}
              </For>
            </div>
            <Show when={offers().length > 1}>
              <div class="flex justify-center gap-1.5">
                <For each={offers()}>
                  {(e, i) => (
                    <button
                      type="button"
                      class={`size-2 rounded-full ${at() === i() ? "bg-base-content" : "bg-base-content/25"}`}
                      aria-label={`Show ${e.name}`}
                      onClick={() => track?.scrollTo?.({ left: i() * track.clientWidth, behavior: "smooth" })}
                    />
                  )}
                </For>
              </div>
            </Show>
          </Show>
          <Show when={props.canMoveLater}>
            <button
              type="button"
              class="btn btn-outline w-full"
              onClick={() => {
                props.onMoveLater();
                props.onClose();
              }}
            >
              Do another exercise first
            </button>
          </Show>
          <p class="text-xs opacity-70">{swapCopy.painNote}</p>
        </div>
        <button type="button" class="modal-backdrop" aria-label="Close swap" onClick={props.onClose} />
      </div>
    </Portal>
  );
}
