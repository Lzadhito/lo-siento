import { useParams } from "@solidjs/router";
import { createSignal, For, Show } from "solid-js";
import { Redirect } from "../../app/screens/Redirect";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { FinishMoment } from "../achievements/FinishMoment";
import { recapOf, type Recap } from "../achievements/recap";
import { Row } from "../achievements/RewardMoment";
import { useProfile } from "../profile/profileStore";
import { set, strength } from "../progress/copy";
import { StoryButton } from "../progress/StoryButton";
import * as shieldCopy from "../shields/copy";
import { Shield } from "../shields/Shield";
import { DeleteWorkout } from "./DeleteWorkout";
import { readTraining } from "./history";

/** FB-109: the finish screen of a past workout, to look at or share again. */
export function RecapScreen() {
  const { profile } = useProfile();
  const params = useParams<{ id: string }>();
  return (
    <Show when={profile()}>
      {(p) => (
        <Show when={params.id} keyed>
          {(id: string) => <RecapPage profile={p()} id={id} />}
        </Show>
      )}
    </Show>
  );
}

function RecapPage(props: { profile: Profile; id: string }) {
  const data = useLiveQuery<{ recap: Recap | null } | null>(async () => ({ recap: recapOf(await readTraining(props.profile.id), props.profile, props.id) }), null);
  const [removing, setRemoving] = createSignal(false);
  return (
    <Show when={data()}>
      {(d) => (
        <Show when={d().recap} fallback={<Show when={!removing()}><Redirect to="/" /></Show>}>
          {(r) => (
            <div class="modal modal-open" role="dialog" aria-label="Workout celebration">
              <FinishMoment
                revisit
                profile={props.profile}
                from={r().from}
                to={r().quest.steps}
                win={r().quest.win}
                doubled={r().quest.doubled}
                treat={false}
                shield={r().shield}
                week={{ count: r().week, target: props.profile.sessions_per_week }}
                buttons={
                  <>
                    <StoryButton profile={props.profile} sessionId={props.id} class="btn-secondary btn-lg w-full" />
                    <a href={`/log/${props.id}`} class="btn btn-primary btn-lg w-full">
                      Back to the sets
                    </a>
                    <DeleteWorkout profile={props.profile} sessionId={props.id} onDeleting={() => setRemoving(true)} />
                  </>
                }
              >
                <ul class="flex w-full flex-col gap-2">
                  <Show when={r().painted}>
                    {(s) => {
                      const line = () => (r().shield ? shieldCopy.yours(r().shield!.n) : shieldCopy.painted(s().def.name, s().painted.filter(Boolean).length, s().painted.length));
                      return (
                        <li class="rounded-box bg-base-200 flex items-center gap-3 px-3 py-1 text-left">
                          <div class="shrink-0">
                            <Shield parts={s().def.parts} painted={s().painted} width={36} label={line()} />
                          </div>
                          <strong class="leading-tight">{line()}</strong>
                        </li>
                      );
                    }}
                  </Show>
                  <For each={r().levels}>{(g) => <Row icon="💪" title={strength(g.name, set(g.best.now.set.kg, g.best.now.set.reps))} line={g.best.exercise.name} />}</For>
                  <For each={r().unlocked}>{(x) => <Row icon={x.icon} title={x.title} line={x.how} />}</For>
                </ul>
              </FinishMoment>
            </div>
          )}
        </Show>
      )}
    </Show>
  );
}
