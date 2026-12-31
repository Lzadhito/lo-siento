import { For, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { Profile } from "../../data/types";
import { photosFor } from "../../content";
import { swapCopy } from "../safety/copy";
import { BackChip } from "./BackChip";
import { FullScreenPhoto } from "./FullScreenPhoto";
import { CORE_SLOT, type CoreChoice } from "./core";
import type { Today } from "./plan";
import { swapToday } from "./swap";
import { BackClose } from "../../app/backClose";

/** FB-064: swap the whole core section for another bundle, for this session. In a Portal for the same reason as SwapDialog. */
export function CoreSwapDialog(props: { profile: Profile; sessionId: string; core: Today["core"]; onClose: () => void }) {
  const offers = () => props.core.choices.filter((c) => c.id !== props.core.id);
  const heavy = (c: CoreChoice) => c.exercises.find((e) => e.heavy_back);

  async function choose(c: CoreChoice) {
    await swapToday(props.profile, props.sessionId, CORE_SLOT, c.id, "bored");
    props.onClose();
  }

  return (
    <Portal>
      <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label="Swap core">
        <BackClose onClose={() => props.onClose()} />
        <div class="modal-box flex flex-col gap-3 px-4 pb-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">Swap core</h3>
            <button type="button" class="btn btn-circle btn-ghost btn-sm" aria-label="Close" onClick={props.onClose}>
              ✕
            </button>
          </div>
          <For each={offers()}>
            {(c) => (
              <section class="flex flex-col gap-2 rounded-box border border-base-300 p-3" aria-label={c.name}>
                <div class="flex items-center justify-between gap-2">
                  <h4 class="font-bold">{c.name}</h4>
                  <button type="button" class="btn btn-primary h-11 shrink-0" aria-label={`Use ${c.name}`} onClick={() => void choose(c)}>
                    Use this
                  </button>
                </div>
                <Show when={heavy(c)}>{(e) => <BackChip exercise={e()} />}</Show>
                <ul class="grid grid-cols-3 gap-2">
                  <For each={c.exercises}>
                    {(e) => (
                      <li class="flex flex-col gap-1 text-center text-xs font-semibold">
                        <div class="relative w-full">
                          <img src={photosFor(e.id)?.end} alt="" class="aspect-square w-full rounded-box bg-base-200 object-cover" loading="lazy" decoding="async" />
                          <FullScreenPhoto photos={photosFor(e.id)} name={e.name} />
                        </div>
                        {e.name}
                      </li>
                    )}
                  </For>
                </ul>
              </section>
            )}
          </For>
          <p class="text-xs opacity-70">{swapCopy.painNote}</p>
        </div>
        <button type="button" class="modal-backdrop" aria-label="Close swap" onClick={props.onClose} />
      </div>
    </Portal>
  );
}
