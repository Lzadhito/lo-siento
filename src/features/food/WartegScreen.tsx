import { createMemo, createSignal, For, Show } from "solid-js";
import { foods, wartegPacks, wartegTips, type Food } from "../../content";
import { plateTotal } from "../../domain/nutrition/plate";
import { useProfile } from "../profile/profileStore";
import type { Profile } from "../../data/types";
import { logPlate } from "./actions";
import * as copy from "./copy";
import { rupiah } from "./formatting";

const byId = (id: string) => foods.find((f) => f.id === id)!;

/** F15: ready packs, or tick side dishes; totals update as you tick. */
export function WartegScreen() {
  const { profile } = useProfile();
  return <Show when={profile()}>{(p) => <WartegScreenBody profile={p()} />}</Show>;
}

function WartegScreenBody(props: { profile: Profile }) {
  const [ticked, setTicked] = createSignal<string[]>([]);
  const [note, setNote] = createSignal("");
  const sides = foods.filter((f) => f.place === "warteg");
  const plate = createMemo(() => ticked().map(byId));
  const total = createMemo(() => plateTotal(plate()));

  const toggle = (id: string) => setTicked(ticked().includes(id) ? ticked().filter((x) => x !== id) : [...ticked(), id]);

  async function log(name: string, parts: Food[]) {
    const p = props.profile;
    if (parts.length === 0) return;
    setNote(`Logged ${name}.`);
    setTicked([]);
    await logPlate(p, name, parts);
  }

  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Warteg mode</h1>
      <div class="card bg-base-200 p-4">
        <h2 class="font-bold">Ordering tips</h2>
        <ul class="list-inside list-disc text-sm">
          <For each={wartegTips}>{(t) => <li>{t}</li>}</For>
        </ul>
      </div>

      <p class="text-sm" role="status">
        {note()}
      </p>

      <div>
        <h2 class="mb-2 font-bold">Ready packs</h2>
        <ul class="flex flex-col gap-2">
          <For each={wartegPacks}>
            {(pack) => {
              const parts = pack.food_ids.map(byId);
              const t = plateTotal(parts);
              return (
                <li class="card bg-base-200 p-3">
                  <p class="font-medium">{pack.name}</p>
                  <p class="text-sm opacity-70">
                    {t.kcal} kcal · {t.protein_g} g protein · {rupiah(t.price_idr)}
                  </p>
                  <button type="button" class="btn btn-primary mt-2" aria-label={`Log ${pack.name}`} onClick={() => void log(pack.name, parts)}>
                    Log this pack
                  </button>
                </li>
              );
            }}
          </For>
        </ul>
      </div>

      <div>
        <h2 class="mb-2 font-bold">Or build your plate</h2>
        <ul class="list rounded-box bg-base-200" aria-label="Side dishes">
          <For each={sides}>
            {(f) => (
              <li class="list-row items-center">
                <input type="checkbox" class="checkbox checkbox-lg" id={`side-${f.id}`} checked={ticked().includes(f.id)} onChange={() => toggle(f.id)} />
                <label for={`side-${f.id}`} class="cursor-pointer">
                  <div class="font-medium">{f.name}</div>
                  <div class="text-sm opacity-70">
                    {f.portion} · {f.kcal} kcal · {f.protein_g} g · {rupiah(f.price_idr)}
                  </div>
                </label>
              </li>
            )}
          </For>
        </ul>
      </div>

      <div class="card bg-base-200 sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] p-4" aria-label="Your plate">
        <p>
          <strong>{total().kcal} kcal</strong> · {total().protein_g} g protein · {rupiah(total().price_idr)}
        </p>
        <button type="button" class="btn btn-primary btn-lg mt-2" disabled={ticked().length === 0} onClick={() => void log(plate().map((f) => f.name).join(", "), plate())}>
          Log this plate
        </button>
        <p class="mt-1 text-xs opacity-60">
          {copy.estimateNote} {copy.priceNote}
        </p>
      </div>
      <a href="/food" class="btn btn-ghost">
        Back to food
      </a>
    </section>
  );
}
