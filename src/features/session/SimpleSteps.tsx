import { createSignal, Show } from "solid-js";
import type { Today } from "./plan";
import { ExercisePhoto } from "./Media";

/** FB-014: once a section is done the button steps aside; the card itself shows it's done. */
const Next = (p: { onNext: () => void; label?: string; done?: boolean }) => (
  <Show when={!p.done}>
    <button type="button" class="btn btn-primary w-full" onClick={p.onNext}>
      {p.label ?? "Done, next"}
    </button>
  </Show>
);

export function WarmupStep(props: { today: Today; onNext: () => void; done?: boolean }) {
  // FB-002: a free pick. Nothing is selected for the person, and going on without a pick is fine.
  const [pick, setPick] = createSignal<string | null>(null);
  return (
    <div class="flex flex-col gap-3">
      <h2 class="text-xl font-bold">Warm-up, {props.today.warmupMinutes} minutes</h2>
      <p class="opacity-70">Easy pace, you can still talk. Pick any you like.</p>
      {props.today.warmup.options.map((o) => (
        <label class="label cursor-pointer justify-start gap-3 whitespace-normal rounded-box border border-base-300 px-3 py-2">
          <input type="radio" name="warmup" class="radio" checked={pick() === o.id} onChange={() => setPick(o.id)} />
          <span>
            {o.name} {o.id === props.today.warmup.recommended && <span class="badge badge-primary badge-sm">Recommended</span>}
            {o.tip && <span class="block text-sm">{o.tip}</span>}
          </span>
        </label>
      ))}
      <Next onNext={props.onNext} done={props.done} />
    </div>
  );
}

export function CoreStep(props: { today: Today; onNext: () => void; done?: boolean }) {
  return (
    <div class="flex flex-col gap-3">
      <h2 class="text-xl font-bold">Core</h2>
      <p class="opacity-70">
        {props.today.core.rounds} rounds, hold {props.today.core.holdSeconds} seconds each. Each side where it says so.
      </p>
      {props.today.core.exercises.map((e) => (
        <div class="rounded-box border border-base-300 px-3 py-2">
          <p class="font-semibold">{e.name}</p>
          <ul class="list-inside list-disc text-sm opacity-80">{e.cues.map((c) => <li>{c}</li>)}</ul>
        </div>
      ))}
      <Next onNext={props.onNext} done={props.done} />
    </div>
  );
}

export function CardioStep(props: { today: Today; onNext: () => void; done?: boolean }) {
  const { min, max } = props.today.cardio.minutes;
  return (
    <div class="flex flex-col gap-3">
      <h2 class="text-xl font-bold">Easy cardio</h2>
      <ExercisePhoto exerciseId={props.today.cardio.exercise.id} name="Easy cardio" />
      <p class="opacity-70">
        {min} to {max} minutes, easy bike or incline walk. Skip it if you're out of time.
      </p>
      <Next onNext={props.onNext} label="Done" done={props.done} />
    </div>
  );
}
