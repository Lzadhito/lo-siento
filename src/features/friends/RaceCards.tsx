import { createSignal, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Avatar } from "../../app/Avatar";
import { raceAction, supabase, type RaceAction } from "../../data/supabase";
import { syncNow } from "../../data/syncRunner";
import type { Person, Race } from "../../data/types";
import { MAX_GOAL, MIN_GOAL, stepGoal } from "../../domain/friends/race";
import { Hills } from "./FeedCard";
import { RaceRoad } from "./RaceRoad";
import * as copy from "./copy";
import { walkRace, type Walk } from "./walk";

type Who = Pick<Person, "display_name" | "avatar">;
export type RaceAct = (a: RaceAction) => Promise<boolean>;

/** Does it and fetches the result. False without signal, or when the race changed meanwhile. */
export async function sendRace(a: RaceAction): Promise<boolean> {
  if (!supabase || !navigator.onLine) return false;
  const ok = await raceAction(supabase, a).catch(() => false);
  await syncNow();
  return ok;
}

/** − 5 + workouts. */
export function GoalPicker(props: { goal: number; onChange: (goal: number) => void }) {
  const step = (by: number, sign: string, label: string, end: number) => (
    <button type="button" class="btn btn-lg w-15 text-2xl" aria-label={label} disabled={props.goal === end} onClick={() => props.onChange(stepGoal(props.goal, by))}>
      {sign}
    </button>
  );
  return (
    <div class="flex items-center justify-center gap-4" role="group" aria-label={copy.firstToLabel}>
      {step(-1, "−", copy.fewer, MIN_GOAL)}
      <span class="w-28 text-center" aria-live="polite">
        <span class="block text-5xl leading-none font-bold">{props.goal}</span>
        <span class="font-bold">{copy.workoutsWord}</span>
      </span>
      {step(1, "+", copy.more, MAX_GOAL)}
    </div>
  );
}

/** A friend asks me to race, or suggests another goal. */
export function RaceAsk(props: { race: Race; me: Who; them: Who; act?: RaceAct; onDone?: (line: string) => void }) {
  const [busy, setBusy] = createSignal(false);
  const [problem, setProblem] = createSignal(false);
  /** The goal I'm about to suggest. */
  const [other, setOther] = createSignal<number | null>(null);
  const run = async (a: RaceAction, line: string) => {
    setBusy(true);
    const ok = await (props.act ?? sendRace)(a);
    setBusy(false);
    setProblem(!ok);
    if (ok) props.onDone?.(line);
  };
  const name = () => props.them.display_name;
  return (
    <div class="card overflow-hidden bg-base-200" aria-label={copy.raceFrom(name())}>
      <Hills wide look="me" class="h-40 border-b-3 border-(--ink)">
        <span class="flex items-center gap-3">
          <Avatar name={name()} avatar={props.them.avatar} size="large" />
          <span class="text-3xl font-bold">{copy.vs}</span>
          <Avatar name={props.me.display_name} avatar={props.me.avatar} size="large" />
        </span>
      </Hills>
      <div class="flex flex-col gap-3 p-4">
        <span class="flex flex-col">
          <h2 class="text-2xl leading-tight wrap-anywhere">{copy.raceFrom(name())}</h2>
          <span>{copy.firstTo(props.race.goal)}</span>
          <span class="text-sm">{copy.raceShares}</span>
        </span>
        <Show
          when={other()}
          fallback={
            <>
              <button type="button" class="btn btn-secondary w-full" disabled={busy()} onClick={() => void run({ kind: "yes", id: props.race.id, goal: props.race.goal }, copy.raceOn(name()))}>
                {copy.letsRace}
              </button>
              <span class="flex gap-2">
                <button type="button" class="btn flex-1 whitespace-nowrap" disabled={busy()} onClick={() => setOther(props.race.goal)}>
                  {copy.changeGoal}
                </button>
                <button type="button" class="btn flex-1 whitespace-nowrap" disabled={busy()} onClick={() => void run({ kind: "leave", id: props.race.id }, copy.raceNotNow)}>
                  {copy.notNow}
                </button>
              </span>
            </>
          }
        >
          {(goal) => (
            <>
              <GoalPicker goal={goal()} onChange={setOther} />
              <button type="button" class="btn btn-secondary w-full" disabled={busy() || goal() === props.race.goal} onClick={() => void run({ kind: "change", id: props.race.id, goal: goal() }, copy.raceAsked(name()))}>
                {copy.suggest(goal())}
              </button>
            </>
          )}
        </Show>
        <Show when={problem()}>
          <p role="status" class="text-sm">
            {copy.needsSignal}
          </p>
        </Show>
      </div>
    </div>
  );
}

/** A small button that asks for a second tap: it ends the race for both. */
export function LeaveRace(props: { race: Race; label: string; act?: RaceAct }) {
  const [sure, setSure] = createSignal(false);
  const [problem, setProblem] = createSignal(false);
  const leave = async () => {
    if (!sure()) return setSure(true);
    setSure(false);
    setProblem(!(await (props.act ?? sendRace)({ kind: "leave", id: props.race.id })));
  };
  return (
    <>
      <button type="button" class="btn btn-ghost btn-sm min-h-11 self-center" onClick={() => void leave()}>
        {sure() ? copy.leaveSure : props.label}
      </button>
      <Show when={problem()}>
        <p role="status" class="text-center text-sm">
          {copy.needsSignal}
        </p>
      </Show>
    </>
  );
}

/** A race on the road: both on their way, or how it ended. */
export function RaceCard(props: { race: Race; me: Who; them: Who; /** Set on the Race tab: the avatars walk and the bars fill. */ walked?: Map<string, Walk>; children?: JSX.Element }) {
  const r = () => props.race;
  const name = () => props.them.display_name;
  const title = () => (r().result === "me" ? copy.youWon : r().result === "them" ? copy.theyWon(name()) : r().result === "both" ? copy.bothWon : copy.youAnd(name()));
  const row = (who: Who, label: string, count: () => number, mine: boolean) => (
    <div class={`flex items-center gap-3 px-4 py-2 ${mine ? "bg-secondary/25" : ""}`}>
      <Avatar name={who.display_name} avatar={who.avatar} />
      <span class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="flex justify-between gap-2 font-bold">
          <span class="truncate">{label}</span>
          <span class="shrink-0">{copy.countOf(count(), r().goal)}</span>
        </span>
        <progress class="progress progress-primary h-3 w-full border-2 border-(--ink) bg-base-100" value={count()} max={r().goal} aria-label={label} />
      </span>
    </div>
  );
  return (
    <div
      ref={(el: HTMLDivElement) => {
        const seen = props.walked;
        if (!seen) return;
        const id = r().id;
        const to: [number, number] = [r().mine / r().goal, r().theirs / r().goal];
        let walk = seen.get(id);
        // Somewhere new: walk from where it was last drawn.
        if (!walk || walk.to[0] !== to[0] || walk.to[1] !== to[1]) {
          walk = { from: walk?.to ?? [0, 0], to, began: performance.now() };
          seen.set(id, walk);
        }
        walkRace(el, walk, r().result != null);
      }}
      class="card overflow-hidden bg-base-200"
      aria-label={copy.youAnd(name())}
    >
      <RaceRoad label={copy.roadLabel(name())} racers={[{ person: props.me, share: r().mine / r().goal }, { person: props.them, share: r().theirs / r().goal }]} />
      <div class="px-4 pt-3 pb-1">
        <h2 class="text-xl leading-tight wrap-anywhere">{title()}</h2>
        <p class="text-sm">{copy.firstTo(r().goal)}</p>
      </div>
      {row(props.me, copy.you, () => r().mine, true)}
      {row(props.them, name(), () => r().theirs, false)}
      <div class="flex flex-col p-3">{props.children}</div>
    </div>
  );
}
