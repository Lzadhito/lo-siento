import { createMemo, For, Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { PageTitle } from "../../app/PageTitle";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { useProfile } from "../profile/profileStore";
import { readTraining, type Training } from "../session/history";
import * as copy from "./copy";
import { LiftChart } from "./LiftChart";
import { dayLabel, lifts, setsText, unitOf, type Lift } from "./lifts";

export function LiftsScreen() {
  const { profile } = useProfile();
  return <Show when={profile()}>{(p) => <Lifts profile={p()} />}</Show>;
}

/** FB-050: every exercise with its weight; one of them (?exercise=) opens its chart and all its workouts. */
function Lifts(props: { profile: Profile }) {
  const location = useLocation();
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const all = createMemo(() => (training() ? lifts(training()!) : []));
  const open = () => all().find((l) => l.id === new URLSearchParams(location.search).get("exercise"));
  return (
    <section class="flex flex-col gap-4 p-4">
      <PageTitle>{copy.liftsTitle}</PageTitle>
      <Show when={training()}>
        <Show when={open()?.id} keyed fallback={<LiftList lifts={all()} />}>
          <LiftDetail lift={open()!} />
        </Show>
      </Show>
    </section>
  );
}

const amount = (l: Lift, v: number) => `${v} ${unitOf(l.history.metric, l.timed)}`;

function LiftList(props: { lifts: Lift[] }) {
  return (
    <div class="card bg-base-200 p-4">
      <p class="text-sm opacity-70">{props.lifts.length > 0 ? copy.liftsIntro : copy.liftsEmpty}</p>
      <ul class="mt-2 flex flex-col divide-y divide-base-300" aria-label={copy.liftsBack}>
        <For each={props.lifts}>
          {(l) => (
            <li>
              <a href={`/lifts?exercise=${l.id}`} class="flex min-h-14 items-center gap-3 py-2">
                <span class="min-w-0 flex-1">
                  <span class="block font-semibold leading-tight">{l.name}</span>
                  <span class="text-xs opacity-70">{dayLabel(l.history.days.at(-1)!.day)}</span>
                </span>
                <Spark lift={l} />
                <strong class="w-16 shrink-0 text-right">{amount(l, l.history.now)}</strong>
              </a>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}

/** The shape of the line only; the number beside it says the rest. */
function Spark(props: { lift: Lift }) {
  const points = () => {
    const v = props.lift.history.days.map((d) => d.value);
    const min = Math.min(...v);
    const span = Math.max(...v) - min;
    return v.map((x, i) => `${2 + (i / (v.length - 1)) * 52},${span === 0 ? 12 : 21 - ((x - min) / span) * 18}`).join(" ");
  };
  return (
    <Show when={props.lift.history.days.length > 1}>
      <svg viewBox="0 0 56 24" class="h-6 w-14 shrink-0" aria-hidden="true">
        <polyline points={points()} fill="none" stroke="var(--chart-line)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      </svg>
    </Show>
  );
}

function LiftDetail(props: { lift: Lift }) {
  const h = () => props.lift.history;
  return (
    <>
      <a href="/lifts" class="btn self-start">
        ‹ {copy.liftsBack}
      </a>
      <div class="card bg-base-200 p-4" aria-label={props.lift.name}>
        <h2 class="text-xl font-bold">{props.lift.name}</h2>
        <dl class="my-3 grid grid-cols-3 gap-2">
          <For each={["first", "now", "best"] as const}>
            {(k) => (
              <div>
                <dt class="text-xs opacity-70">{copy.liftsStats[k]}</dt>
                <dd class="text-lg font-bold">{amount(props.lift, h()[k])}</dd>
              </div>
            )}
          </For>
        </dl>
        <LiftChart lift={props.lift} />
      </div>
      <div class="card bg-base-200 p-4">
        <h2 class="font-bold">{copy.liftsHistory}</h2>
        <ul class="mt-1 flex flex-col divide-y divide-base-300 text-sm" aria-label={copy.liftsHistory}>
          <For each={[...h().days].reverse()}>
            {(d) => (
              <li class="flex gap-3 py-2">
                <span class="w-20 shrink-0 opacity-70">{dayLabel(d.day)}</span>
                <span class="min-w-0 flex-1 font-semibold">{setsText(d, props.lift.timed)}</span>
              </li>
            )}
          </For>
        </ul>
      </div>
    </>
  );
}
