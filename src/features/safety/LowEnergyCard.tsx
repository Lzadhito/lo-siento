import { createSignal, For, Show } from "solid-js";
import { foods } from "../../content";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { lowEnergyAlarm, type LowEnergy, type SessionPerformance } from "../../domain/safety/lowEnergy";
import { finishedSessions, readTraining, setsInSession, type Training } from "../session/history";
import { allowanceFor, readFood } from "../food/data";
import { lowEnergy as copy } from "../food/copy";

/** Cheap pre-training ideas (PRD_DETAIL F19), from our own list. */
const IDEAS = ["pisang", "telur_rebus", "roti_tawar"];

export function sessionPerformances(t: Training): SessionPerformance[] {
  return finishedSessions(t).map((s) => {
    const perf: SessionPerformance = {};
    for (const set of setsInSession(t, s.id)) {
      const cur = perf[set.exercise_id];
      if (!cur || set.reps > cur.reps) perf[set.exercise_id] = { weight: set.weight_kg, reps: set.reps };
    }
    return perf;
  });
}

async function readAlarm(profile: Profile): Promise<LowEnergy> {
  const [t, f] = await Promise.all([readTraining(profile.id), readFood(profile.id)]);
  const now = new Date();
  return lowEnergyAlarm({
    sessions: sessionPerformances(t),
    logs: f.logs,
    allowanceKcal: allowanceFor(profile, f.metrics, now.getFullYear()).kcal,
    now,
  });
}

/** F19: a gentle card on Home. Info colour, never red; "Got it" hides it until the app is reopened. */
export function LowEnergyCard(props: { profile: Profile }) {
  const alarm = useLiveQuery<LowEnergy>(() => readAlarm(props.profile), null);
  const [hidden, setHidden] = createSignal(false);
  return (
    <Show when={alarm() && !hidden()}>
      <div class="alert alert-info alert-soft text-base-content flex flex-col items-start" role="status" aria-label="Energy check">
        <p class="font-bold">{copy.title}</p>
        <p>{alarm() === "ask" ? copy.ask : copy.eatOrRest}</p>
        <Show when={alarm() === "eat_or_rest"}>
          <p class="text-sm font-semibold">{copy.ideas}</p>
          <ul class="list-inside list-disc text-sm">
            <For each={IDEAS.map((id) => foods.find((f) => f.id === id)!)}>{(f) => <li>{f.name} ({f.portion})</li>}</For>
          </ul>
        </Show>
        <button type="button" class="btn btn-sm" onClick={() => setHidden(true)}>
          {copy.dismiss}
        </button>
      </div>
    </Show>
  );
}
