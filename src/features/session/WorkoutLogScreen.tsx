import { useParams } from "@solidjs/router";
import { createSignal, For, Show } from "solid-js";
import { PageTitle } from "../../app/PageTitle";
import { Redirect } from "../../app/screens/Redirect";
import { findExercise, findFocus } from "../../content";
import type { Profile, SetLog, WorkoutSession } from "../../data/types";
import { syncNow } from "../../data/syncRunner";
import { useLiveQuery } from "../../data/useLiveQuery";
import { localDate } from "../../domain/week/week";
import { useProfile } from "../profile/profileStore";
import { sessionName, setCount } from "../progress/copy";
import { addFinishedSet, correctFinishedSet, removeFinishedSet } from "./actions";
import { DeleteWorkout } from "./DeleteWorkout";
import { countedSessionRows, equipmentKind, loadFromKg, readTraining, setsInSession, type Training } from "./history";
import { isTimed, takesKg } from "./plan";
import { SetEditor } from "./SetEditor";
import { setRow } from "./SetSteppers";

/** FB-105: one finished workout, opened from the Home calendar. Sets can be fixed, added and removed, or the whole workout. */
export function WorkoutLogScreen() {
  const { profile } = useProfile();
  const params = useParams<{ id: string }>();
  return (
    <Show when={profile()}>
      {(p) => (
        <Show when={params.id} keyed>
          {(id: string) => <Log profile={p()} id={id} />}
        </Show>
      )}
    </Show>
  );
}

const dayLabel = (at: string) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${localDate(at)}T00:00:00Z`));

/** Exercise ids in the order they were first logged. */
const exercisesOf = (t: Training, sessionId: string) => [
  ...new Set(
    setsInSession(t, sessionId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((s) => s.exercise_id),
  ),
];

function Log(props: { profile: Profile; id: string }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const session = (): WorkoutSession | undefined => training()?.sessions.find((s) => s.id === props.id && s.finished_at !== null);
  /** The set open for a correction. */
  const [editing, setEditing] = createSignal<string | null>(null);
  const [removing, setRemoving] = createSignal(false);
  /** One change at a time: each reads what the one before wrote. */
  let busy = false;
  async function change(run: () => Promise<unknown>) {
    if (busy) return;
    busy = true;
    try {
      await run();
      setEditing(null);
      void syncNow();
    } finally {
      busy = false;
    }
  }

  return (
    <section class="flex flex-col gap-4 p-4">
      <Show when={training()} fallback={<span class="loading loading-spinner" />}>
        <Show when={session()} fallback={<Show when={!removing()}><Redirect to="/" /></Show>}>
          {(s) => (
            <>
              <PageTitle>{sessionName({ template: s().template, focus: findFocus(s().focus)?.name ?? null })}</PageTitle>
              <p class="opacity-70">
                {dayLabel(s().finished_at!)} · {setCount(setsInSession(training()!, props.id).length)}
              </p>
              <Show when={countedSessionRows(training()!).some((x) => x.id === props.id)}>
                <a href={`/log/${props.id}/recap`} class="btn btn-secondary btn-lg w-full">
                  🎉 See the celebration
                </a>
              </Show>
              <For each={exercisesOf(training()!, props.id)}>
                {(exId: string) => {
                  const ex = findExercise(exId);
                  const rows = () => setsInSession(training()!, props.id, exId);
                  const timed = () => !!ex && isTimed(ex);
                  const unit = () => (timed() ? "sec" : "reps");
                  const name = ex?.name ?? exId;
                  return (
                    <article class="card bg-base-200" aria-label={name}>
                      <div class="card-body gap-2 p-3">
                        <h2 class="font-bold">{name}</h2>
                        <div class={`${setRow} text-center text-xs opacity-70`} aria-hidden="true">
                          <span>Set</span>
                          <span>kg</span>
                          <span>{timed() ? "Seconds" : "Reps"}</span>
                          <span />
                        </div>
                        <ul class="flex flex-col gap-1">
                          <For each={rows().map((r) => r.id)}>
                            {(setId: string) => {
                              let last: SetLog = rows().find((r) => r.id === setId)!;
                              const row = () => (last = rows().find((r) => r.id === setId) ?? last);
                              return (
                                <li>
                                  <Show
                                    when={editing() === setId}
                                    fallback={
                                      <button
                                        type="button"
                                        class={`${setRow} min-h-11 w-full rounded-box`}
                                        aria-label={`${name} set ${row().set_no}: ${row().weight_kg === null ? "Bodyweight" : `${row().weight_kg} kg`}, ${row().reps} ${unit()}. Edit`}
                                        onClick={() => setEditing(setId)}
                                      >
                                        <span class="text-center text-sm font-semibold">{row().set_no}</span>
                                        <span class="text-center font-semibold">{row().weight_kg ?? "Body"}</span>
                                        <span class="text-center font-semibold">{row().reps}</span>
                                        <svg viewBox="0 0 24 24" class="size-4 justify-self-center opacity-70" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                          <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                        </svg>
                                      </button>
                                    }
                                  >
                                    <SetEditor
                                      takesKg={takesKg(exId)}
                                      setNo={row().set_no}
                                      load={loadFromKg(row().weight_kg) ?? "bodyweight"}
                                      reps={row().reps}
                                      kind={ex ? equipmentKind(ex) : "dumbbell"}
                                      timed={timed()}
                                      onSave={(load, reps) => change(() => correctFinishedSet(props.profile, row(), load, reps))}
                                      onCancel={() => setEditing(null)}
                                      // The last set left goes with "Delete workout".
                                      onRemove={setsInSession(training()!, props.id).length > 1 ? () => void change(() => removeFinishedSet(props.profile, row())) : undefined}
                                    />
                                  </Show>
                                </li>
                              );
                            }}
                          </For>
                        </ul>
                        <button type="button" class="btn btn-sm btn-ghost self-start" aria-label={`Add a set of ${name}`} onClick={() => void change(() => addFinishedSet(props.profile, rows().at(-1)!))}>
                          + Set
                        </button>
                      </div>
                    </article>
                  );
                }}
              </For>
              <DeleteWorkout profile={props.profile} sessionId={props.id} onDeleting={() => setRemoving(true)} />
            </>
          )}
        </Show>
      </Show>
    </section>
  );
}
