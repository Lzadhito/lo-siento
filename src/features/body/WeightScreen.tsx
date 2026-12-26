import { createMemo, createSignal, For, Show } from "solid-js";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { BodyMetric, Profile } from "../../data/types";
import { change, parseBodyWeight, weeklyAverages } from "../../domain/body/trend";
import { localDate } from "../../domain/week/week";
import { list } from "../../data/repo";
import { useProfile } from "../profile/profileStore";
import { saveBodyMetric } from "../food/actions";
import { weightIntro } from "../food/copy";
import { BodyWeightChart } from "./BodyWeight";

export function WeightScreen() {
  const { profile } = useProfile();
  return <Show when={profile()}>{(p) => <WeightFlow profile={p()} />}</Show>;
}

const num = (s: string) => (s.trim() === "" || Number.isNaN(Number(s)) ? null : Number(s));
const signed = (n: number, unit: string) => `${n > 0 ? "+" : ""}${n} ${unit}`;
const weekLabel = (monday: string) => new Date(`${monday}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

function WeightFlow(props: { profile: Profile }) {
  const metrics = useLiveQuery<BodyMetric[]>(() => list("body_metrics", (m) => m.profile_id === props.profile.id), []);
  const [weight, setWeight] = createSignal("");
  const [waist, setWaist] = createSignal("");
  const [error, setError] = createSignal("");
  const weeks = createMemo(() => weeklyAverages(metrics()));

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const w = weight().trim() === "" ? null : parseBodyWeight(weight());
    const c = num(waist());
    if (weight().trim() === "" && c === null) return setError("Add a weight or a waist size.");
    if ((weight().trim() !== "" && w === null) || (c !== null && (c < 40 || c > 200))) return setError("Check the number.");
    setError("");
    setWeight("");
    setWaist("");
    await saveBodyMetric(props.profile, localDate(new Date()), { weight_kg: w, waist_cm: c }, metrics());
  }

  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Weight and waist</h1>
      <p class="text-sm opacity-70">{weightIntro}</p>
      <form class="card bg-base-200 flex flex-col gap-2 p-4" onSubmit={submit}>
        <label class="input input-lg w-full">
          <span class="label">Weight (kg)</span>
          <input inputmode="decimal" aria-label="Weight (kg)" value={weight()} onInput={(e) => setWeight(e.currentTarget.value)} />
        </label>
        <label class="input input-lg w-full">
          <span class="label">Waist (cm)</span>
          <input inputmode="decimal" aria-label="Waist (cm)" value={waist()} onInput={(e) => setWaist(e.currentTarget.value)} />
        </label>
        <Show when={error()}>
          <p class="text-sm">{error()}</p>
        </Show>
        <button type="submit" class="btn btn-primary btn-lg">
          Save for today
        </button>
      </form>
      <Show when={metrics().some((m) => m.weight_kg !== null)}>
        <div class="card bg-base-200 p-4">
          <BodyWeightChart metrics={metrics()} />
        </div>
      </Show>
      <ul class="list rounded-box bg-base-200" aria-label="Weekly averages">
        <For each={[...weeks()].reverse()} fallback={<li class="list-row opacity-70">No entries yet.</li>}>
          {(w, i) => {
            const index = () => weeks().length - 1 - i();
            const dw = () => change(weeks(), index(), "weight_kg");
            const dc = () => change(weeks(), index(), "waist_cm");
            return (
              <li class="list-row">
                <span class="text-sm opacity-60">Week of {weekLabel(w.week)}</span>
                <div>
                  <Show when={w.weight_kg !== null}>
                    <div>
                      {w.weight_kg} kg
                      <Show when={dw() !== null}>
                        <span class="text-sm opacity-70"> · {signed(dw()!, "kg")} from last week</span>
                      </Show>
                    </div>
                  </Show>
                  <Show when={w.waist_cm !== null}>
                    <div>
                      Waist {w.waist_cm} cm
                      <Show when={dc() !== null}>
                        <span class="text-sm opacity-70"> · {signed(dc()!, "cm")}</span>
                      </Show>
                    </div>
                  </Show>
                </div>
              </li>
            );
          }}
        </For>
      </ul>
      <a href="/food" class="btn btn-ghost">
        Back to food
      </a>
    </section>
  );
}
