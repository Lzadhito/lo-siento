import { createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Training } from "../session/history";
import * as copy from "./copy";
import { LiftChart } from "./LiftChart";
import { fullestLift, lifts, type Lift } from "./lifts";

/** FB-050: one exercise's chart, and the way to all of them. */
export function WeightProgressCard(props: { training: Training }) {
  const all = createMemo(() => lifts(props.training));
  return (
    <LiftPicker lifts={all()} empty={copy.liftsEmpty}>
      <a href="/lifts" class="btn mt-3 w-full">
        {copy.liftsAll}
      </a>
    </LiftPicker>
  );
}

/** Pick an exercise, see its chart. Starts on the one with the most to show. */
export function LiftPicker(props: { lifts: Lift[]; empty: string; children?: JSX.Element }) {
  const [pick, setPick] = createSignal<string | null>(null);
  const chosen = () => props.lifts.find((l) => l.id === pick()) ?? fullestLift(props.lifts);
  return (
    <div class="card bg-base-200 p-4" aria-label={copy.liftsTitle}>
      <h2 class="font-bold">{copy.liftsTitle}</h2>
      <Show when={chosen()?.id} keyed fallback={<p class="text-sm opacity-70">{props.empty}</p>}>
        {(id: string) => (
          <>
            <p class="text-sm opacity-70">{copy.liftsIntro}</p>
            <select class="select my-2 w-full" aria-label="Exercise" value={id} onChange={(e) => setPick(e.currentTarget.value)}>
              <For each={props.lifts}>{(l) => <option value={l.id} selected={l.id === id}>{l.name}</option>}</For>
            </select>
            <Show when={props.lifts.find((l) => l.id === id)}>{(l) => <LiftChart lift={l()} />}</Show>
            {props.children}
          </>
        )}
      </Show>
    </div>
  );
}
