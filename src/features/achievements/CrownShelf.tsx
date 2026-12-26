import { For } from "solid-js";
import { CROWNS, crownOf } from "../../content/crowns";

/** FB-054: all six crowns. Earned ones in color with the current one on rays; the rest are shapes still ahead. */
export function CrownShelf(props: { stage: number }) {
  return (
    <ul class="card bg-base-200 grid grid-cols-3 gap-3 p-4" aria-label="Crowns">
      <For each={CROWNS.map((c, i) => ({ ...c, n: i + 1 }))}>
        {(c) => (
          <li class={`crown-slot ${c.n <= props.stage ? "crown-slot-have" : ""} ${c.n === props.stage ? "crown-slot-now" : ""}`}>
            <img src={crownOf(c.n)!.src} alt={c.n <= props.stage ? `${c.label}, yours` : c.label} class={`w-full ${c.n <= props.stage ? "" : "crown-ahead"}`} />
          </li>
        )}
      </For>
    </ul>
  );
}
