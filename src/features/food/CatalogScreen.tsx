import { createSignal, For, Show } from "solid-js";
import { foods, foodPlaces } from "../../content";
import { useProfile } from "../profile/profileStore";
import type { Profile } from "../../data/types";
import { logCatalogFood } from "./actions";
import * as copy from "./copy";
import { rupiah } from "./formatting";

/** F16: browse the catalog by place, tap to log. */
export function CatalogScreen() {
  const { profile } = useProfile();
  return <Show when={profile()}>{(p) => <CatalogScreenBody profile={p()} />}</Show>;
}

function CatalogScreenBody(props: { profile: Profile }) {
  const [place, setPlace] = createSignal<string>("warteg");
  const [note, setNote] = createSignal("");
  const items = () => foods.filter((f) => f.place === place());

  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Browse food</h1>
      <div role="tablist" class="tabs tabs-box flex-wrap" aria-label="Where">
        <For each={[...foodPlaces]}>
          {(p) => (
            <button type="button" role="tab" class={`tab ${place() === p ? "tab-active" : ""}`} aria-selected={String(place() === p) as "true" | "false"} onClick={() => setPlace(p)}>
              {copy.placeLabels[p]}
            </button>
          )}
        </For>
      </div>
      <p class="text-sm" role="status">
        {note()}
      </p>
      <ul class="list rounded-box bg-base-200" aria-label="Foods">
        <For each={items()}>
          {(f) => (
            <li>
              <button
                type="button"
                class="list-row w-full text-left"
                aria-label={`Log ${f.name}`}
                onClick={async () => {
                  const p = props.profile;
                  setNote(`Logged ${f.name}.`);
                  await logCatalogFood(p, f);
                }}
              >
                <div>
                  <div class="font-medium">
                    {f.name}{" "}
                    <Show when={!f.verified}>
                      <span class="badge badge-ghost badge-sm">{copy.unverifiedBadge}</span>
                    </Show>
                  </div>
                  <div class="text-sm opacity-70">
                    {f.portion} · {f.kcal} kcal · {f.protein_g} g protein{f.price_idr !== null ? ` · ${rupiah(f.price_idr)}` : ""}
                  </div>
                  <Show when={f.lighter_version}>
                    <div class="text-xs opacity-70">Lighter: {f.lighter_version}</div>
                  </Show>
                </div>
              </button>
            </li>
          )}
        </For>
      </ul>
      <p class="text-xs opacity-60">
        {copy.estimateNote} {copy.priceNote}
      </p>
      <a href="/food" class="btn btn-ghost">
        Back to food
      </a>
    </section>
  );
}
