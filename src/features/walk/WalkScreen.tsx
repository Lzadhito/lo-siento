import { createSignal, For, onCleanup, Show } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { findMove, moveTypes } from "../../content";
import type { ClassLog, Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { CLASS_MIN_MINUTES, WALK_COUNTS_MINUTES, WALK_LEVELS, WALKS_PER_LEVEL } from "../../domain/constants";
import { phaseAt, phasesOf, timedMinutes, timerIsCurrent, walkLevel } from "../../domain/walk/walk";
import { localDate } from "../../domain/week/week";
import { PageTitle } from "../../app/PageTitle";
import { showClassToast } from "../classes/ClassToast";
import { useProfile } from "../profile/profileStore";
import { readTraining } from "../session/history";
import { ExercisePhoto } from "../session/Media";
import { TabCarousel } from "../session/TabCarousel";
import * as copy from "./copy";
import { readTimer, saveTimer, type Timer } from "./timer";
import { Choice, WalkSheet } from "./WalkSheet";

/** FB-048: a walk as a workout. Pick a length and start, or log one already done. */
export function WalkScreen() {
  const { profile } = useProfile();
  return (
    <section class="flex flex-col gap-4 p-4">
      <PageTitle>{copy.title}</PageTitle>
      <Show when={profile()}>{(p) => <WalkBody profile={p()} />}</Show>
    </section>
  );
}

function WalkBody(props: { profile: Profile }) {
  const navigate = useNavigate();
  const walks = useLiveQuery<ClassLog[] | null>(async () => (await readTraining(props.profile.id)).walks, null);
  const stored = readTimer(props.profile.id);
  const [timer, setTimerState] = createSignal<Timer | null>(stored && timerIsCurrent(stored.startedAt, new Date()) ? stored : null);
  const setTimer = (t: Timer | null) => {
    saveTimer(props.profile.id, t);
    setTimerState(t);
  };
  const [move, setMove] = createSignal<string>("walk");
  /** Back to picking: the carousel is mounted again and starts at its first picture. */
  const leave = () => {
    setMove("walk");
    setTimer(null);
  };
  const [picked, setPicked] = createSignal<number | null>(null);
  const [logging, setLogging] = createSignal(false);
  const saved = (message: string) => {
    setTimer(null);
    showClassToast(message);
    navigate("/");
  };

  return (
    <Show when={walks()}>
      {(w) => {
        const level = () => walkLevel(w(), new Date());
        const minutes = () => picked() ?? level().minutes;
        return (
          <Show
            when={timer()}
            keyed
            fallback={
              <>
                <div class="card bg-base-200 gap-4 p-4" aria-label="Your walk">
                  <div class="flex items-center justify-between">
                    <h2 class="text-xl font-bold">{copy.level(level())}</h2>
                    <span class="flex gap-1" role="img" aria-label={`${level().good} of ${WALKS_PER_LEVEL} walks at this level`}>
                      <For each={Array.from({ length: WALKS_PER_LEVEL }, (_, i) => i)}>
                        {(i) => <span class={`size-4 rounded-full border-2 border-current ${i < level().good ? "bg-success" : ""}`} />}
                      </For>
                    </span>
                  </div>
                  <TabCarousel label="What" ids={moveIds} name={(id) => findMove(id)?.name ?? ""} onShow={setMove}>
                    {(id) => <ExercisePhoto exerciseId={findMove(id)?.photo ?? id} name={findMove(id)?.name ?? ""} slide />}
                  </TabCarousel>
                  <div class="flex flex-wrap gap-2" role="group" aria-label={copy.howLong}>
                    {WALK_LEVELS.map((m) => (
                      <Choice group="plan" label={`${m} min`} checked={minutes() === m} onPick={() => setPicked(m)} />
                    ))}
                  </div>
                  <PhaseBar minutes={minutes()} at={null} />
                  <p class="text-sm">{copy.brisk}</p>
                  <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => setTimer({ startedAt: new Date().toISOString(), plan: minutes(), move: move() })}>
                    {copy.start}
                  </button>
                </div>
                <button type="button" class="btn btn-outline btn-lg w-full" onClick={() => setLogging(true)}>
                  {copy.already}
                </button>
                <p class="text-sm">{copy.stop}</p>
                <Show when={logging()}>
                  <WalkSheet profile={props.profile} move={move()} onSaved={saved} onClose={() => setLogging(false)} />
                </Show>
              </>
            }
          >
            {(t) => <Running profile={props.profile} timer={t} onSaved={saved} onLeave={leave} />}
          </Show>
        );
      }}
    </Show>
  );
}

const moveIds = moveTypes.map((m) => m.id);

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** The three parts, as wide as they are long. The running one is filled in. */
function PhaseBar(props: { minutes: number; at: number | null }) {
  return (
    <div class="flex w-full gap-1" aria-label="Plan" role="list">
      <For each={phasesOf(props.minutes)}>
        {(p, i) => (
          <div
            role="listitem"
            aria-current={props.at === i() ? "step" : undefined}
            class={`walk-phase min-w-20 whitespace-nowrap rounded-2xl px-1 py-1.5 text-center text-sm ${props.at === null ? (p.kind === "brisk" ? "bg-secondary text-secondary-content" : "bg-base-100") : props.at === i() ? "bg-secondary text-secondary-content" : props.at > i() ? "bg-success text-success-content" : "bg-base-100"}`}
            style={{ "flex-grow": p.minutes, "flex-basis": "0" }}
          >
            {copy.phase[p.kind]} <span class="block font-bold">{p.minutes} min</span>
          </div>
        )}
      </For>
    </div>
  );
}

function Running(props: { profile: Profile; timer: Timer; onSaved: (message: string) => void; onLeave: () => void }) {
  // Always read from the start time, so a locked screen or a reload doesn't lose any of it.
  const [now, setNow] = createSignal(Date.now());
  const tick = setInterval(() => setNow(Date.now()), 1000);
  onCleanup(() => clearInterval(tick));
  const elapsed = () => Math.max(0, Math.floor((now() - Date.parse(props.timer.startedAt)) / 1000));
  const phase = () => phaseAt(props.timer.plan, elapsed());
  const minutes = () => timedMinutes(props.timer.startedAt, props.timer.plan, new Date(now()));
  const [ending, setEnding] = createSignal<"save" | "early" | null>(null);

  return (
    <>
      <div class="card bg-base-200 items-center gap-4 p-5 text-center" aria-label="Walk timer">
        <p class="text-2xl font-bold" role="status">
          {phase() ? copy.phase[phase()!.phase.kind] : copy.bonus}
        </p>
        <p class="font-mono text-6xl font-bold tabular-nums" data-testid="walk-clock">
          {clock(phase()?.left ?? elapsed())}
        </p>
        <PhaseBar minutes={props.timer.plan} at={phase()?.index ?? 3} />
        <Show when={minutes() >= WALK_COUNTS_MINUTES}>
          <span class="badge badge-success badge-lg">{copy.counts}</span>
        </Show>
        <Show
          when={ending() === "early"}
          fallback={
            <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => setEnding(minutes() < CLASS_MIN_MINUTES ? "early" : "save")}>
              {copy.finish}
            </button>
          }
        >
          <p>{copy.early}</p>
          <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => setEnding(null)}>
            {copy.keepGoing}
          </button>
          <button type="button" class="btn btn-ghost w-full" onClick={() => props.onLeave()}>
            {copy.leave}
          </button>
        </Show>
      </div>
      <p class="text-sm">{copy.stop}</p>
      <Show when={ending() === "save"}>
        <WalkSheet
          profile={props.profile}
          start={{ move: props.timer.move, minutes: minutes(), day: localDate(props.timer.startedAt) }}
          onSaved={props.onSaved}
          onClose={() => setEnding(null)}
        />
      </Show>
    </>
  );
}
