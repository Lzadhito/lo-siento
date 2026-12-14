import { createSignal, Show } from "solid-js";
import type { Load } from "../../domain/progression/progression";
import { loadReason, sessionStopped } from "../safety/copy";
import type { LoadChange } from "./actions";

const SORENESS = [
  { n: 1, label: "Not sore" },
  { n: 2, label: "A little" },
  { n: 3, label: "Some" },
  { n: 4, label: "Quite sore" },
  { n: 5, label: "Very sore" },
];

export const loadLabel = (l: Load) => (l === "bodyweight" ? "Bodyweight" : `${l} kg`);

export function FinishStep(props: { canFinish: boolean; onFinish: (soreness: number) => void; onStop: () => void }) {
  const [soreness, setSoreness] = createSignal<number | null>(null);
  return (
    <div class="flex flex-col gap-3">
      <Show
        when={props.canFinish}
        fallback={
          <>
            <h2 class="text-xl font-bold">Stopping for today?</h2>
            <p class="opacity-70">{sessionStopped}</p>
            <button type="button" class="btn btn-primary btn-lg w-full" onClick={props.onStop}>
              Stop for today
            </button>
          </>
        }
      >
        <h2 class="text-xl font-bold">How sore are you?</h2>
        <p class="opacity-70">This helps plan the next session. Pick what feels closest.</p>
        <div class="grid grid-cols-1 gap-2" role="group" aria-label="Soreness">
          {SORENESS.map((s) => (
            <button type="button" class={`btn btn-lg ${soreness() === s.n ? "btn-primary" : "btn-outline"}`} aria-pressed={String(soreness() === s.n) as "true" | "false"} onClick={() => setSoreness(s.n)}>
              {s.label}
            </button>
          ))}
        </div>
        <button type="button" class="btn btn-primary btn-lg w-full" disabled={soreness() === null} onClick={() => props.onFinish(soreness()!)}>
          Finish session
        </button>
      </Show>
    </div>
  );
}

export function DoneScreen(props: { changes: LoadChange[] }) {
  return (
    <div class="flex flex-col gap-4">
      <h1 class="text-2xl font-bold">Nice work</h1>
      <p>Session saved. See you next time.</p>
      <Show when={props.changes.length > 0}>
        <div class="rounded-box border border-base-300 p-3">
          <p class="font-semibold">Next time</p>
          <ul class="mt-1 flex flex-col gap-1">
            {props.changes.map((c) => (
              <li>
                <strong>{c.name}</strong>: {loadLabel(c.from)} to {loadLabel(c.to)}. <span class="opacity-70">{loadReason[c.reason]}</span>
              </li>
            ))}
          </ul>
        </div>
      </Show>
      <a href="/" class="btn btn-primary btn-lg w-full">
        Back home
      </a>
    </div>
  );
}
