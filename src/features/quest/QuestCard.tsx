import { createSignal, Show } from "solid-js";
import { wantsGym } from "../../content";
import type { Profile, Reward } from "../../data/types";
import { list } from "../../data/repo";
import { useLiveQuery } from "../../data/useLiveQuery";
import { PATH_STEPS } from "../../domain/constants";
import { rewardSteps } from "../../domain/quest/quest";
import { readTraining } from "../session/history";
import * as copy from "./copy";
import { questOf, type Quest } from "./data";
import { Road } from "./Road";
import { quietStrength, strengthQuiet } from "./seen";

/** FB-048 on Home: where the person is on the path and what comes next. */
export function QuestCard(props: { profile: Profile }) {
  const data = useLiveQuery<{ quest: Quest; rewards: Reward[] } | null>(async () => {
    const [t, rewards] = await Promise.all([readTraining(props.profile.id), list("rewards", (r) => r.profile_id === props.profile.id)]);
    return { quest: questOf(t), rewards };
  }, null);
  const [quiet, setQuiet] = createSignal(strengthQuiet(props.profile.id));
  return (
    <Show when={data()}>
      {(d) => {
        const path = () => d().quest.path;
        /** The closest own reward still ahead on this path. */
        const treat = () => {
          const ahead = rewardSteps(d().quest.steps).filter((s) => s > d().quest.steps);
          const values = ahead.map((s) => ({ left: s - d().quest.steps, text: d().rewards.find((r) => r.milestone_type === "steps" && r.milestone_value === s)?.text }));
          return values.find((v) => v.text);
        };
        return (
          <div class="card bg-base-200 gap-3 p-4" aria-label="Your path">
            <div class="flex items-baseline justify-between">
              <h2 class="text-xl font-bold">{copy.title}</h2>
              <p class="text-sm">{copy.step(path().at, PATH_STEPS)}</p>
            </div>
            <Road profile={props.profile} steps={d().quest.steps} at={path().at} />
            <p class="font-bold" data-testid="path-next">
              {treat() ? copy.toReward(treat()!.left, treat()!.text!) : copy.toStop(path().next - path().at)}
            </p>
            <Show when={!treat()}>
              <a href="/achievements" class="btn btn-outline w-full">
                {copy.addReward}
              </a>
            </Show>
            <Show when={path().done > 0}>
              <p class="text-sm">🏁 {copy.pathsDone(path().done)}</p>
            </Show>
            <Show when={d().quest.offerStrength && wantsGym(props.profile.side_quests) && !quiet()}>
              <div class="flex flex-col gap-2" aria-label="Next quest">
                <p class="font-bold">{copy.strengthOffer}</p>
                <div class="flex gap-2">
                  <a href="/today?short=1" class="btn btn-primary flex-1">
                    {copy.strengthYes}
                  </a>
                  <button
                    type="button"
                    class="btn btn-ghost flex-1"
                    onClick={() => {
                      quietStrength(props.profile.id);
                      setQuiet(true);
                    }}
                  >
                    {copy.strengthLater}
                  </button>
                </div>
              </div>
            </Show>
          </div>
        );
      }}
    </Show>
  );
}
