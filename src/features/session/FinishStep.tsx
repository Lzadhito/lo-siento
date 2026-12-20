import { shareText, steadyAfterUp, steadyLines, weekProgress } from "../progress/copy";
import { lineOfTheDay } from "../../domain/consistency/consistency";
import { createSignal, Show } from "solid-js";
import type { Load } from "../../domain/progression/progression";
import { loadReason, sessionStopped } from "../safety/copy";
import type { LoadChange } from "./actions";
import { SaveProgressCard } from "../onboarding/SaveProgressCard";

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

export type SessionRecap = { /** "Session A" or a focus name like "Legs & glutes". */ name: string; exercises: string[]; sets: number; week: { count: number; target: number }; shareButton: boolean };

/** F25: screenshot-friendly. Never shows body weight or food. */
export function DoneScreen(props: { changes: LoadChange[]; recap?: SessionRecap }) {
  const share = async () => {
    const r = props.recap!;
    const text = shareText(r.name, r.exercises.length, r.sets);
    if (navigator.share) await navigator.share({ text }).catch(() => undefined);
  };
  return (
    <div class="flex flex-col gap-4">
      <h1 class="text-2xl font-bold">Nice work</h1>
      <Show when={props.recap} fallback={<p>Session saved. See you next time.</p>}>
        {(r) => (
          <div class="card bg-primary text-primary-content p-5" aria-label="Session recap">
            <p class="text-sm opacity-80">{r().name} done</p>
            <p class="text-4xl font-bold">{r().sets} sets</p>
            <ul class="mt-2 text-sm">
              {r().exercises.map((e) => (
                <li>{e}</li>
              ))}
            </ul>
            <p class="mt-3 font-semibold">{weekProgress(r().week.count, r().week.target)}</p>
            <p class="mt-1 text-sm opacity-80">{lineOfTheDay(steadyLines, new Date(), 1)}</p>
          </div>
        )}
      </Show>
      <Show when={props.changes.length > 0}>
        <div class="rounded-box border border-base-300 p-3">
          <p class="font-semibold">Next time</p>
          <Show when={props.changes.some((c) => c.reason === "up")}>
            <p class="text-sm opacity-70">{steadyAfterUp}</p>
          </Show>
          <ul class="mt-1 flex flex-col gap-1">
            {props.changes.map((c) => (
              <li>
                <strong>{c.name}</strong>: {loadLabel(c.from)} to {loadLabel(c.to)}. <span class="opacity-70">{loadReason[c.reason]}</span>
              </li>
            ))}
          </ul>
        </div>
      </Show>
      <Show when={props.recap?.shareButton}>
        <button type="button" class="btn btn-outline btn-lg w-full" onClick={() => void share()}>
          Share
        </button>
      </Show>
      <SaveProgressCard />
      <a href="/" class="btn btn-primary btn-lg w-full">
        Back home
      </a>
    </div>
  );
}
