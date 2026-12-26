import { shareText, steadyAfterUp, steadyLines, weekProgress } from "../progress/copy";
import { lineOfTheDay } from "../../domain/consistency/consistency";
import { createSignal, For, Show } from "solid-js";
import type { Load } from "../../domain/progression/progression";
import { loadReason, sessionStopped, stayedNote } from "../safety/copy";
import type { Profile } from "../../data/types";
import { WalkSheet } from "../walk/WalkSheet";
import * as walkCopy from "../walk/copy";
import type { LoadChange } from "./actions";
import { ScaleRow } from "./ScaleRow";
import { SaveProgressCard } from "../onboarding/SaveProgressCard";

/** FB-037: 0 is not sore, 5 is very sore. */
const SORENESS = [0, 1, 2, 3, 4, 5];

export const loadLabel = (l: Load) => (l === "bodyweight" ? "Bodyweight" : `${l} kg`);

export type MuscleChoice = { pattern: string; name: string };

export function FinishStep(props: {
  canFinish: boolean;
  /** FB-015: the muscles trained today, and those marked as weak before. */
  muscles: MuscleChoice[];
  weakBefore: readonly string[];
  onFinish: (soreness: number | null, weak: string[]) => void;
  onStop: () => void;
  /** FB-048: the cardio was done and nothing else, so it is saved as a walk. */
  profile: Profile;
  onWalkSaved: (message: string) => void;
}) {
  const [walking, setWalking] = createSignal(false);
  /** Only what the person tapped; the rest follows what was marked before. */
  const [marks, setMarks] = createSignal<Record<string, boolean>>({});
  const weak = (pattern: string) => marks()[pattern] ?? props.weakBefore.includes(pattern);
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
            <button type="button" class="btn btn-outline btn-lg w-full" onClick={() => setWalking(true)}>
              {walkCopy.saveCardio}
            </button>
            <Show when={walking()}>
              <WalkSheet profile={props.profile} onSaved={props.onWalkSaved} onClose={() => setWalking(false)} />
            </Show>
          </>
        }
      >
        <h2 class="text-xl font-bold">Wrap up</h2>
        <div class="flex flex-col gap-1">
          <p>
            <span class="font-semibold">How sore are you?</span>
            <span class="text-sm opacity-70"> · optional, helps plan the next session</span>
          </p>
          <ScaleRow label="Soreness" numbers={SORENESS} value={soreness()} onPick={setSoreness} />
          <div class="flex justify-between text-sm opacity-70">
            <span>Not sore</span>
            <span>Very sore</span>
          </div>
        </div>
        <Show when={props.muscles.length > 0}>
          <div class="flex flex-col gap-1">
            <p>
              <span class="font-semibold">Any muscle still feel weak?</span>
              <span class="text-sm opacity-70"> · optional, it gets extra work next time</span>
            </p>
            <div class="flex flex-wrap gap-2" role="group" aria-label="Weak muscles">
              <For each={props.muscles.map((m) => m.pattern)}>
                {(pattern: string) => (
                  <button
                    type="button"
                    class={`btn ${weak(pattern) ? "btn-primary" : "btn-outline"}`}
                    aria-pressed={String(weak(pattern)) as "true" | "false"}
                    onClick={() => setMarks({ ...marks(), [pattern]: !weak(pattern) })}
                  >
                    {props.muscles.find((m) => m.pattern === pattern)?.name}
                  </button>
                )}
              </For>
            </div>
          </div>
        </Show>
        <button
          type="button"
          class="btn btn-primary btn-lg w-full"
          onClick={() => props.onFinish(soreness(), props.muscles.map((m) => m.pattern).filter(weak))}
        >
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
                <strong>{c.name}</strong>: {c.from === c.to ? loadLabel(c.to) : `${loadLabel(c.from)} to ${loadLabel(c.to)}`}.{" "}
                <span class="opacity-70">{c.reason !== "keep" ? loadReason[c.reason] : !c.automatic ? stayedNote.manual : c.calibrating ? stayedNote.calibrating : stayedNote.auto}</span>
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
