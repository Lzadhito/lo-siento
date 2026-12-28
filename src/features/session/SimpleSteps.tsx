import { createSignal, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { BackChip } from "./BackChip";
import { CoreSwapDialog } from "./CoreSwapDialog";
import { coreDose, holdOf, type Today } from "./plan";
import { SwapButton } from "./SwapButton";
import { ExercisePhoto } from "./Media";
import { TabCarousel } from "./TabCarousel";
import { partsOf } from "../../domain/session/workTimer";
import { StartTimer, type StartWork } from "./WorkTimer";

/** FB-074: the exercise whose countdown runs, and how to start one. */
type Timed = { working: string | undefined; onWork: StartWork };

/** A hold or stretch gets time to get into position; minutes on a machine start right away. */
function MoveTimer(props: Timed & { id: string; name: string; seconds: number; eachSide?: boolean; ready?: boolean }) {
  return (
    <StartTimer
      seconds={props.seconds}
      eachSide={props.eachSide}
      name={props.name}
      running={props.working === props.id}
      onStart={() => props.onWork({ id: props.id, name: props.name, parts: partsOf({ seconds: props.seconds, eachSide: props.eachSide, ready: props.ready }) })}
    />
  );
}

/** FB-014: once a section is done the button steps aside; the card itself shows it's done. */
const Next = (p: { onNext: () => void; label?: string; done?: boolean }) => (
  <Show when={!p.done}>
    <button type="button" class="btn btn-primary w-full" onClick={p.onNext}>
      {p.label ?? "Done, next"}
    </button>
  </Show>
);

/** FB-002: a free pick. The slide in view is the pick; the recommended one only comes first. */
export function WarmupStep(props: Timed & { today: Today; onNext: () => void; done?: boolean }) {
  const recommended = () => props.today.warmup.recommended;
  const ids = () => {
    const all = props.today.warmup.options.map((o) => o.id);
    return [...all.filter((id) => id === recommended()), ...all.filter((id) => id !== recommended())];
  };
  const option = (id: string) => props.today.warmup.options.find((o) => o.id === id);
  return (
    <div class="flex flex-col gap-3">
      <h2 class="text-xl font-bold">Warm-up, {props.today.warmupMinutes} minutes</h2>
      <p class="opacity-70">Easy pace, you can still talk. Swipe or tap to pick any you like.</p>
      <TabCarousel label="Warm-up options" ids={ids()} name={(id) => option(id)?.name ?? ""}>
        {(id) => (
          <>
            <ExercisePhoto exerciseId={id} name={option(id)?.name ?? ""} slide />
            <p class="grow-0 font-semibold">
              {option(id)?.name} <Show when={id === recommended()}><span class="badge badge-primary badge-sm">Recommended</span></Show>
            </p>
            <Show when={option(id)?.tip}>{(tip) => <p class="grow-0 text-sm">{tip()}</p>}</Show>
            <MoveTimer working={props.working} onWork={props.onWork} id={id} name={option(id)?.name ?? ""} seconds={props.today.warmupMinutes * 60} />
          </>
        )}
      </TabCarousel>
      <Next onNext={props.onNext} done={props.done} />
    </div>
  );
}

/** FB-064: the whole section can be swapped for another bundle until it is done. */
export function CoreStep(props: Timed & { today: Today; profile: Profile; sessionId: string | undefined; onNext: () => void; done?: boolean }) {
  const [swapping, setSwapping] = createSignal(false);
  const exercise = (id: string) => props.today.core.exercises.find((e) => e.id === id);
  return (
    <div class="flex flex-col gap-3">
      <div class="flex items-center gap-2">
        <h2 class="text-xl font-bold">Core</h2>
        <Show when={props.sessionId && !props.done && props.today.core.choices.length > 1}>
          <SwapButton label="Swap core" onClick={() => setSwapping(true)} />
        </Show>
      </div>
      <p class="opacity-70">Do every one, {props.today.core.rounds} rounds.</p>
      <Show when={swapping()}>
        <CoreSwapDialog profile={props.profile} sessionId={props.sessionId!} core={props.today.core} onClose={() => setSwapping(false)} />
      </Show>
      <TabCarousel label="Core exercises" ids={props.today.core.exercises.map((e) => e.id)} name={(id) => exercise(id)?.name ?? ""}>
        {(id) => (
          <>
            <ExercisePhoto exerciseId={id} name={exercise(id)?.name ?? ""} slide />
            <p class="grow-0 font-semibold">
              {exercise(id)?.name} <span class="badge badge-sm">{coreDose(id)}</span>
            </p>
            <Show when={exercise(id)?.heavy_back}>
              <BackChip exercise={{ heavy_back: true }} />
            </Show>
            <ul class="list-inside list-disc text-sm opacity-80">{exercise(id)?.cues.map((c) => <li>{c}</li>)}</ul>
            <Show when={holdOf(id)}>
              {(hold) => <MoveTimer working={props.working} onWork={props.onWork} id={id} name={exercise(id)?.name ?? ""} {...hold()} ready />}
            </Show>
          </>
        )}
      </TabCarousel>
      <Next onNext={props.onNext} done={props.done} />
    </div>
  );
}

export function CardioStep(props: Timed & { today: Today; onNext: () => void; done?: boolean }) {
  const { min, max } = props.today.cardio.minutes;
  return (
    <div class="flex flex-col gap-3">
      <h2 class="text-xl font-bold">Easy cardio</h2>
      <ExercisePhoto exerciseId={props.today.cardio.exercise.id} name="Easy cardio" />
      <p class="opacity-70">
        {min} to {max} minutes, easy bike or incline walk. Skip it if you're out of time.
      </p>
      <MoveTimer working={props.working} onWork={props.onWork} id={props.today.cardio.exercise.id} name="Easy cardio" seconds={min * 60} />
      <Next onNext={props.onNext} label="Done" done={props.done} />
    </div>
  );
}

/** FB-018, FB-060: optional, so it has no button and never counts toward "done". The photo is the how-to, with one short line. */
export function CooldownStep(props: Timed & { today: Today }) {
  const exercise = (id: string) => props.today.cooldown.find((e) => e.id === id);
  return (
    <div class="flex flex-col gap-3">
      <h2 class="flex items-center gap-2 text-xl font-bold">
        Cooldown <span class="badge badge-sm font-normal">Optional</span>
      </h2>
      <TabCarousel label="Cooldown moves" ids={props.today.cooldown.map((e) => e.id)} name={(id) => exercise(id)?.name ?? ""}>
        {(id) => (
          <>
            <ExercisePhoto exerciseId={id} name={exercise(id)?.name ?? ""} slide />
            <p class="grow-0 font-semibold">{exercise(id)?.cues[0]}</p>
            <Show when={holdOf(id)}>
              {(hold) => <MoveTimer working={props.working} onWork={props.onWork} id={id} name={exercise(id)?.name ?? ""} {...hold()} ready />}
            </Show>
          </>
        )}
      </TabCarousel>
    </div>
  );
}
