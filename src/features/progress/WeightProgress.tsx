import { createMemo, createSignal, For, Show } from "solid-js";
import type { Training } from "../session/history";
import * as copy from "./copy";
import { LiftChart } from "./LiftChart";
import { fullestLift, lifts } from "./lifts";

/** FB-050: one exercise's chart on Home, and the way to all of them. */
export function WeightProgressCard(props: { training: Training }) {
  const all = createMemo(() => lifts(props.training));
  const [pick, setPick] = createSignal<string | null>(null);
  const chosen = () => all().find((l) => l.id === pick()) ?? fullestLift(all());
  return (
    <div class="card bg-base-200 p-4" aria-label={copy.liftsTitle}>
      <h2 class="font-bold">{copy.liftsTitle}</h2>
      <Show when={chosen()?.id} keyed fallback={<p class="text-sm opacity-70">{copy.liftsEmpty}</p>}>
        {(id: string) => (
          <>
            <p class="text-sm opacity-70">{copy.liftsIntro}</p>
            <select class="select my-2 w-full" aria-label="Exercise" value={id} onChange={(e) => setPick(e.currentTarget.value)}>
              <For each={all()}>{(l) => <option value={l.id} selected={l.id === id}>{l.name}</option>}</For>
            </select>
            <Show when={all().find((l) => l.id === id)}>{(l) => <LiftChart lift={l()} />}</Show>
            <a href="/lifts" class="btn mt-3 w-full">
              {copy.liftsAll}
            </a>
          </>
        )}
      </Show>
    </div>
  );
}
