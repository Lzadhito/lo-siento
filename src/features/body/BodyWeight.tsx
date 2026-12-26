import { createMemo, createSignal, Show } from "solid-js";
import { list } from "../../data/repo";
import type { BodyMetric, Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { parseBodyWeight, weightDays } from "../../domain/body/trend";
import { localDate } from "../../domain/week/week";
import { saveBodyMetric } from "../food/actions";
import { DayChart } from "../progress/DayChart";
import { dayHint } from "../progress/copy";
import { KgStepper } from "../session/SetSteppers";
import * as copy from "./copy";

const readMetrics = (profile: Profile) => list("body_metrics", (m) => m.profile_id === profile.id);

/** Saves today's body weight. A second one on the same day replaces the first. */
export const logBodyWeight = async (profile: Profile, kg: number) =>
  saveBodyMetric(profile, localDate(new Date()), { weight_kg: kg, waist_cm: null }, await readMetrics(profile));

/** Null until the first read, so the field never shows an old number for a moment. */
function useMetrics(profile: () => Profile) {
  return useLiveQuery<BodyMetric[] | null>(() => readMetrics(profile()), null);
}

/** − and + move 0.1 kg, from the last weight when nothing is entered yet. The last weight is only a hint until then. */
function BodyWeightField(props: { profile: Profile; metrics: BodyMetric[]; value: number | null; onChange: (kg: number | null) => void }) {
  const [hint, setHint] = createSignal(false);
  const last = () => weightDays(props.metrics).at(-1);
  const today = () => (last()?.day === localDate(new Date()) ? last()!.value : null);
  const shown = () => props.value ?? today();
  const from = () => shown() ?? last()?.value ?? props.profile.weight_kg;
  const set = (text: string) => {
    const kg = parseBodyWeight(text);
    setHint(kg === null);
    if (kg !== null) props.onChange(kg);
  };
  return (
    <div>
      <div class="flex items-center gap-2">
        <div class="min-w-0 flex-1">
          <KgStepper
            of="Body"
            text={shown() === null ? "" : String(shown())}
            placeholder={String(from())}
            onLighter={() => set(String(from() - 0.1))}
            onHeavier={() => set(String(from() + 0.1))}
            onChange={(input) => {
              if (input.value.trim() === "") {
                setHint(false);
                props.onChange(null);
                input.value = today() === null ? "" : String(today());
              } else {
                set(input.value);
                input.value = shown() === null ? "" : String(shown());
              }
            }}
          />
        </div>
        <span class="text-sm font-semibold">kg</span>
      </div>
      <Show when={hint()}>
        <p class="mt-1 text-sm" role="status">
          {copy.typeHint}
        </p>
      </Show>
    </div>
  );
}

/** FB-050: body weight with every workout, on the Today page. Optional; the page's Start button saves it. */
export function BodyWeightToday(props: { profile: Profile; value: number | null; onChange: (kg: number | null) => void }) {
  const metrics = useMetrics(() => props.profile);
  return (
    <div class="card bg-base-200 gap-2 p-4" aria-label={copy.todayTitle}>
      <h2 class="font-semibold">
        {copy.todayTitle} <span class="font-normal opacity-60">Optional</span>
      </h2>
      <Show when={metrics()}>{(m) => <BodyWeightField profile={props.profile} metrics={m()} value={props.value} onChange={props.onChange} />}</Show>
      <p class="text-sm opacity-70">{copy.todayNote}</p>
    </div>
  );
}

export function BodyWeightChart(props: { metrics: BodyMetric[] }) {
  const days = createMemo(() => weightDays(props.metrics));
  return (
    <Show when={days().length > 0} fallback={<p class="text-sm opacity-70">{copy.empty}</p>}>
      <DayChart
        name={copy.title}
        unit="kg"
        days={days()}
        detail={(i) => copy.dayDetail(days()[i]!.value, days()[i]!.weekAverage)}
        hint={days().length > 1 ? dayHint : copy.one}
      />
    </Show>
  );
}

/** FB-050: the body weight chart on Home, and today's weight for a day without a workout. */
export function BodyWeightCard(props: { profile: Profile }) {
  const metrics = useMetrics(() => props.profile);
  const [value, setValue] = createSignal<number | null>(null);
  const save = async () => {
    const kg = value();
    if (kg === null) return;
    await logBodyWeight(props.profile, kg);
    setValue(null);
  };
  return (
    <div class="card bg-base-200 gap-2 p-4" aria-label={copy.title}>
      <h2 class="font-bold">{copy.title}</h2>
      <Show when={metrics()}>
        {(m) => (
          <>
            <BodyWeightChart metrics={m()} />
            <p class="mt-1 text-sm font-semibold">{copy.todayTitle}</p>
            <BodyWeightField profile={props.profile} metrics={m()} value={value()} onChange={setValue} />
            <div class="mt-1 grid grid-cols-2 gap-2">
              <a href="/weight" class="btn">
                {copy.more}
              </a>
              <button type="button" class="btn btn-primary" disabled={value() === null} onClick={() => void save()}>
                {copy.save}
              </button>
            </div>
          </>
        )}
      </Show>
    </div>
  );
}
