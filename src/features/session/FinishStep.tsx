import { shareText, steadyLines, weekProgress } from "../progress/copy";
import { lineOfTheDay } from "../../domain/consistency/consistency";
import { createSignal, For, Show } from "solid-js";
import type { Load } from "../../domain/progression/progression";
import { sessionStopped } from "../safety/copy";
import type { Profile } from "../../data/types";
import { syncNow } from "../../data/syncRunner";
import { WalkSheet } from "../walk/WalkSheet";
import * as walkCopy from "../walk/copy";
import { bodyPartFocus } from "../../content";
import { markTooEasy, pickNext, type LoadChange } from "./actions";
import * as copy from "./copy";
import { NewLevels } from "../progress/StrengthLevels";
import type { GroupStrength } from "../progress/strength";
import { BodyIcon } from "./BodyIcon";
import { ScaleRow } from "./ScaleRow";
import { IstiqamahCard } from "./IstiqamahCard";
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

/** An optional question answered with chips. A second tap takes the answer back. */
function Chips(props: { ask: string; choices: { id: string; name: string }[]; on: (id: string) => boolean; onTap: (id: string) => void; icons?: boolean }) {
  return (
    <div class="flex flex-col gap-1">
      <p>
        <span class="font-semibold">{props.ask}</span>
        <span class="text-sm opacity-70"> · optional</span>
      </p>
      <div class={props.icons ? "grid grid-cols-4 gap-2" : "flex flex-wrap gap-2"} role="group" aria-label={props.ask}>
        <For each={props.choices}>
          {(c) => (
            <button
              type="button"
              class={`btn ${props.icons ? "h-full flex-col justify-start gap-1 px-1 py-2 text-xs leading-tight" : ""} ${props.on(c.id) ? "btn-primary" : "btn-outline"}`}
              aria-pressed={String(props.on(c.id)) as "true" | "false"}
              onClick={() => props.onTap(c.id)}
            >
              <Show when={props.icons}>
                <BodyIcon id={c.id} />
              </Show>
              {c.name}
            </button>
          )}
        </For>
      </div>
    </div>
  );
}

export type SessionRecap = { /** "Session A" or a focus name like "Legs & glutes". */ name: string; exercises: string[]; sets: number; week: { count: number; target: number }; shareButton: boolean; /** FB-075 */ levels: GroupStrength[] };

/** F25: screenshot-friendly. Never shows body weight or food. */
export function DoneScreen(props: { profile: Profile; sessionId: string; changes: LoadChange[]; recap?: SessionRecap }) {
  // FB-052: two optional questions. Every tap is saved, and "Next time" below follows.
  const [easy, setEasy] = createSignal<string[]>([]);
  const [nextFocus, setNextFocus] = createSignal<string | null>(null);
  const toggleEasy = (c: LoadChange) => {
    const on = !easy().includes(c.exerciseId);
    const all = on ? [...easy(), c.exerciseId] : easy().filter((id) => id !== c.exerciseId);
    setEasy(all);
    void markTooEasy(props.profile, props.sessionId, all, c, on).then(() => syncNow());
  };
  const toggleNext = (id: string) => {
    const to = nextFocus() === id ? null : id;
    setNextFocus(to);
    void pickNext(props.sessionId, to).then(() => syncNow());
  };
  const nextTime = (c: LoadChange) => {
    const more = easy().includes(c.exerciseId) ? c.ifTooEasy : null;
    const to = more && more !== "set" ? more.load : c.to;
    const weight = c.from === to ? loadLabel(to) : `${loadLabel(c.from)} to ${loadLabel(to)}`;
    return more === "set" ? `${weight}, ${copy.oneMoreSet}` : weight;
  };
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
      <NewLevels groups={props.recap?.levels ?? []} />
      <Show when={props.changes.some((c) => c.askTooEasy)}>
        <Chips
          ask={copy.tooEasyAsk}
          choices={props.changes.filter((c) => c.askTooEasy).map((c) => ({ id: c.exerciseId, name: c.name }))}
          on={(id) => easy().includes(id)}
          onTap={(id) => toggleEasy(props.changes.find((c) => c.exerciseId === id)!)}
        />
      </Show>
      <Chips icons ask={copy.trainNextAsk} choices={bodyPartFocus} on={(id) => nextFocus() === id} onTap={toggleNext} />
      <Show when={props.changes.length > 0}>
        <div class="rounded-box border border-base-300 p-3">
          <p class="font-semibold">Next time</p>
          <ul class="mt-1 flex flex-col gap-1">
            {props.changes.map((c) => (
              <li>
                <strong>{c.name}</strong>: {nextTime(c)}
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
      <IstiqamahCard profileId={props.profile.id} />
      <a href="/" class="btn btn-primary btn-lg w-full">
        Back home
      </a>
    </div>
  );
}
