import { createMemo, createSignal, For, Show } from "solid-js";
import { findExercise } from "../../content";
import type { Profile, Reward } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { list } from "../../data/repo";
import { isFoodReward } from "../../domain/consistency/consistency";
import { DEFAULT_MILESTONE_WEEKS } from "../../domain/constants";
import { useProfile } from "../profile/profileStore";
import { finishedSessions, setsInSession } from "../session/history";
import { saveCheckin, saveReward, type Baseline, type MilestoneType } from "./actions";
import * as copy from "./copy";
import { readProgress, type Progress } from "./data";
import { compare, summarize } from "./summary";

export function ProgressScreen() {
  const { profile } = useProfile();
  return <Show when={profile()}>{(p) => <ProgressBody profile={p()} />}</Show>;
}

type Extra = Pick<Parameters<typeof summarize>[0], "logs" | "metrics">;

function ProgressBody(props: { profile: Profile }) {
  const data = useLiveQuery<Progress | null>(() => readProgress(props.profile), null);
  const extra = useLiveQuery<Extra>(
    async () => ({
      logs: await list("food_logs", (r) => r.profile_id === props.profile.id),
      metrics: await list("body_metrics", (r) => r.profile_id === props.profile.id),
    }),
    { logs: [], metrics: [] },
  );
  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Progress</h1>
      <Show when={data()}>
        {(d) => (
          <>
            <Rewards profile={props.profile} rewards={d().rewards} />
            <BaselineCard profile={props.profile} data={d()} />
            <LoadChart data={d()} />
            <SummaryCard data={d()} extra={extra()} />
          </>
        )}
      </Show>
    </section>
  );
}

const milestoneLabel = (type: string, value: number) => (type === "weeks" ? `${value} complete weeks` : `${value} sessions`);

function Rewards(props: { profile: Profile; rewards: Reward[] }) {
  const slots = createMemo(() => {
    const defaults = DEFAULT_MILESTONE_WEEKS.map((v) => ({ type: "weeks" as MilestoneType, value: v }));
    const custom = props.rewards
      .filter((r) => !(r.milestone_type === "weeks" && (DEFAULT_MILESTONE_WEEKS as readonly number[]).includes(r.milestone_value)))
      .map((r) => ({ type: r.milestone_type as MilestoneType, value: r.milestone_value }));
    return [...defaults, ...custom];
  });
  const [newType, setNewType] = createSignal<MilestoneType>("sessions");
  const [newValue, setNewValue] = createSignal("");
  const [newText, setNewText] = createSignal("");

  return (
    <div class="card bg-base-200 p-4" aria-label="Rewards">
      <h2 class="font-bold">Your rewards</h2>
      <Show when={slots().some((slot) => !props.rewards.some((r) => r.milestone_type === slot.type && r.milestone_value === slot.value))}>
        <p class="text-sm opacity-70">{copy.rewardIdeas}</p>
      </Show>
      <ul class="mt-3 flex flex-col gap-2">
        <For each={slots()}>
          {(slot) => {
            const current = () => props.rewards.find((r) => r.milestone_type === slot.type && r.milestone_value === slot.value);
            const [text, setText] = createSignal(current()?.text ?? "");
            const [editing, setEditing] = createSignal(false);
            const label = () => milestoneLabel(slot.type, slot.value);
            return (
              <li class="flex flex-col gap-1">
                <Show
                  when={current() && !editing()}
                  fallback={
                    <>
                      <label class="text-sm font-medium" for={`reward-${slot.type}-${slot.value}`}>
                        {label()}
                      </label>
                      <div class="join w-full">
                        <input
                          id={`reward-${slot.type}-${slot.value}`}
                          class="input join-item w-full"
                          placeholder="Write my own reward"
                          value={text()}
                          onInput={(e) => setText(e.currentTarget.value)}
                        />
                        <button
                          type="button"
                          class="btn join-item"
                          aria-label={`Save reward for ${label()}`}
                          onClick={async () => {
                            await saveReward(props.profile, slot.type, slot.value, text(), props.rewards);
                            setEditing(false);
                          }}
                        >
                          Save
                        </button>
                      </div>
                      <Show when={isFoodReward(text())}>
                        <p class="text-xs">{copy.foodRewardNote}</p>
                      </Show>
                    </>
                  }
                >
                  {/* Saved: one slim row. Edit turns it back into the field. */}
                  <div class="flex items-center gap-2">
                    <div class="min-w-0 flex-1">
                      <p class="text-xs opacity-70">
                        {label()}
                        <Show when={current()?.claimed_at}>
                          <span class="badge badge-success badge-soft badge-xs ml-2">claimed</span>
                        </Show>
                      </p>
                      <p class="truncate font-bold">{current()!.text}</p>
                    </div>
                    <button
                      type="button"
                      class="btn btn-ghost btn-sm"
                      aria-label={`Edit reward for ${label()}`}
                      onClick={() => {
                        setText(current()!.text);
                        setEditing(true);
                      }}
                    >
                      Edit
                    </button>
                  </div>
                </Show>
              </li>
            );
          }}
        </For>
      </ul>
      <details class="mt-3">
        <summary class="btn btn-ghost btn-sm">Add your own milestone</summary>
      <form
        class="mt-4 flex flex-col gap-2"
        aria-label="Add a milestone"
        onSubmit={async (e) => {
          e.preventDefault();
          const v = Number(newValue());
          if (!Number.isInteger(v) || v <= 0 || !newText().trim()) return;
          await saveReward(props.profile, newType(), v, newText(), props.rewards);
          setNewValue("");
          setNewText("");
        }}
      >
        <div class="flex gap-2">
          <input class="input w-24" inputmode="numeric" aria-label="Milestone number" placeholder="25" value={newValue()} onInput={(e) => setNewValue(e.currentTarget.value)} />
          <select class="select" aria-label="Milestone kind" value={newType()} onChange={(e) => setNewType(e.currentTarget.value as MilestoneType)}>
            <option value="sessions">sessions</option>
            <option value="weeks">complete weeks</option>
          </select>
        </div>
        <input class="input w-full" aria-label="Reward" placeholder="Write my own reward" value={newText()} onInput={(e) => setNewText(e.currentTarget.value)} />
        <button type="submit" class="btn">
          Add
        </button>
      </form>
      </details>
    </div>
  );
}

const QUESTIONS = Object.entries(copy.baselineQuestions) as [keyof Baseline, string][];

function BaselineCard(props: { profile: Profile; data: Progress }) {
  const [answers, setAnswers] = createSignal<Partial<Baseline>>({});
  const [editing, setEditing] = createSignal(false);
  const first = () => props.data.checkins[0]?.answers as Baseline | undefined;
  const latest = () => (props.data.checkins.length > 1 ? (props.data.checkins.at(-1)!.answers as Baseline) : undefined);
  const complete = () => QUESTIONS.every(([k]) => answers()[k] !== undefined);
  const asking = () => !first() || editing();

  return (
    <div class="card bg-base-200 p-4" aria-label="Everyday strength">
      <h2 class="font-bold">Everyday strength</h2>
      <p class="text-sm opacity-70">{copy.baselineIntro}</p>
      <Show
        when={asking()}
        fallback={
          <>
            <ul class="mt-2 flex flex-col gap-1 text-sm">
              <For each={QUESTIONS}>
                {([k, label]) => {
                  const words = () => (latest() ? copy[compare(first()![k], latest()![k])] : copy.baselineScale[first()![k] - 1]);
                  return (
                    <li>
                      {label}: {words()}
                    </li>
                  );
                }}
              </For>
            </ul>
            <button type="button" class="btn btn-sm mt-2 self-start" onClick={() => setEditing(true)}>
              Answer again
            </button>
          </>
        }
      >
        <For each={QUESTIONS}>
          {([k, label]) => (
            <div class="mt-3" role="group" aria-label={label}>
              <p class="text-sm font-medium">{label}</p>
              <div class="join mt-1 w-full">
                <For each={copy.baselineScale}>
                  {(word, i) => (
                    <button
                      type="button"
                      class={`btn join-item btn-sm flex-1 whitespace-nowrap px-1 ${answers()[k] === i() + 1 ? "btn-primary" : ""}`}
                      aria-pressed={String(answers()[k] === i() + 1) as "true" | "false"}
                      onClick={() => setAnswers({ ...answers(), [k]: i() + 1 })}
                    >
                      {word}
                    </button>
                  )}
                </For>
              </div>
            </div>
          )}
        </For>
        <button
          type="button"
          class="btn btn-primary mt-3"
          disabled={!complete()}
          onClick={async () => {
            await saveCheckin(props.profile, answers() as Baseline);
            setAnswers({});
            setEditing(false);
          }}
        >
          Save answers
        </button>
      </Show>
    </div>
  );
}

/** Best set weight per finished session, for exercises with a weight. */
function seriesFor(data: Progress, exerciseId: string): number[] {
  return finishedSessions(data.training).flatMap((s) => {
    const sets = setsInSession(data.training, s.id, exerciseId).filter((x) => x.weight_kg !== null);
    return sets.length ? [Math.max(...sets.map((x) => x.weight_kg!))] : [];
  });
}

function LoadChart(props: { data: Progress }) {
  const ids = createMemo(() => [...new Set(props.data.training.sets.filter((s) => s.weight_kg !== null).map((s) => s.exercise_id))]);
  const [pick, setPick] = createSignal<string | null>(null);
  const chosen = () => pick() ?? ids()[0] ?? null;
  const points = () => (chosen() ? seriesFor(props.data, chosen()!) : []);
  const W = 300;
  const H = 100;
  const path = () => {
    const p = points();
    if (p.length === 0) return "";
    const min = Math.min(...p);
    const max = Math.max(...p);
    const span = max - min || 1;
    return p.map((v, i) => `${p.length === 1 ? W / 2 : (i / (p.length - 1)) * W},${H - 10 - ((v - min) / span) * (H - 20)}`).join(" ");
  };
  return (
    <div class="card bg-base-200 p-4" aria-label="Load over time">
      <h2 class="font-bold">Load over time</h2>
      <Show when={ids().length > 0} fallback={<p class="text-sm opacity-70">Finish a session to see your loads here.</p>}>
        <select class="select mt-2 w-full" aria-label="Exercise" value={chosen() ?? ""} onChange={(e) => setPick(e.currentTarget.value)}>
          <For each={ids()}>{(id) => <option value={id}>{findExercise(id)?.name ?? id}</option>}</For>
        </select>
        <Show when={points().length > 0}>
          <svg viewBox={`0 0 ${W} ${H}`} class="mt-2 w-full" role="img" aria-label={`Load: ${points().join(", ")} kg`}>
            <polyline points={path()} fill="none" stroke="currentColor" stroke-width="3" class="text-primary" />
          </svg>
          <p class="text-sm opacity-70">
            {points()[0]} kg to {points().at(-1)} kg
          </p>
        </Show>
      </Show>
    </div>
  );
}

function SummaryCard(props: { data: Progress; extra: Extra }) {
  const s = () =>
    summarize({
      completeWeeks: props.data.completeWeeks,
      sessions: props.data.training.sessions,
      logs: props.extra.logs,
      metrics: props.extra.metrics,
      swaps: props.data.training.swaps,
      machines: props.data.training.machines,
      pains: props.data.training.pains,
    });
  const pct = (n: number | null) => (n === null ? "-" : `${n}%`);
  const rows = () => [
    ["Complete weeks", String(s().completeWeeks)],
    ["Sessions finished", `${s().sessionsFinished} of ${s().sessionsStarted} started`],
    ["Weight (weekly average)", s().latestWeight === null ? "-" : `${s().latestWeight} kg`],
    ["Waist", s().latestWaist === null ? "-" : `${s().latestWaist} cm`],
    ["Days with food logged, per week", s().foodDaysPerWeek === null ? "-" : String(s().foodDaysPerWeek)],
    ["Typed food entries", pct(s().freeTextShare)],
    ["AI estimates corrected", pct(s().aiCorrectedShare)],
    ["Swaps", Object.entries(s().swapReasons).map(([k, v]) => `${k.replace("_", " ")} ${v}`).join(", ") || "-"],
    ["Machines found", String(s().machinesFound)],
    ["Back or knee notes", String(s().backOrKneeComplaints)],
    ["Very sore after a session", String(s().heavySoreness)],
  ];
  return (
    <div class="card bg-base-200 p-4" aria-label="Summary">
      <h2 class="font-bold">Summary</h2>
      <p class="text-xs opacity-60">Only you see this.</p>
      <table class="table table-sm mt-2">
        <tbody>
          <For each={rows()}>
            {([k, v]) => (
              <tr>
                <td>{k}</td>
                <td class="text-right">{v}</td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}
