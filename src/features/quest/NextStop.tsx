import { createSignal, Show } from "solid-js";
import { crownOf } from "../../content/crowns";
import type { Reward } from "../../data/types";
import { rewardSteps } from "../../domain/quest/quest";
import * as copy from "./copy";
import type { Quest } from "./data";
import { quietStrength, strengthQuiet } from "./seen";

/** The closest own reward still ahead on this path. */
export function nextTreat(steps: number, rewards: readonly Reward[]) {
  const ahead = rewardSteps(steps).filter((s) => s > steps);
  return ahead.map((s) => ({ left: s - steps, text: rewards.find((r) => r.milestone_type === "steps" && r.milestone_value === s)?.text })).find((v) => v.text);
}

/** What comes next on the road, inside Home's start card: the first crown, the person's own treat, or the next stop. */
export function NextStop(props: { quest: Quest; rewards: readonly Reward[] }) {
  const path = () => props.quest.path;
  const treat = () => nextTreat(props.quest.steps, props.rewards);
  const started = () => props.quest.steps > 0;
  return (
    <>
      <Show when={!started()}>
        <p class="flex items-center gap-2 font-bold">
          <img src={crownOf(1)!.src} alt="" class="w-8" />
          {copy.firstCrown}
        </p>
      </Show>
      <Show when={started() || treat()}>
        <div class="flex items-center justify-between gap-2">
          <p class="font-bold" data-testid="path-next">
            {treat() ? copy.toReward(treat()!.left, treat()!.text!) : copy.toStop(path().next - path().at)}
          </p>
          <Show when={!treat()}>
            <a href="/achievements" class="btn btn-ghost -my-1 min-h-11 shrink-0 px-2">
              {copy.addReward}
            </a>
          </Show>
        </div>
      </Show>
      <Show when={path().done > 0}>
        <p class="text-sm">🏁 {copy.pathsDone(path().done)}</p>
      </Show>
    </>
  );
}

/** After the last walk level: a light strength session, once in a while. */
export function StrengthOffer(props: { profileId: string; quest: Quest }) {
  const [quiet, setQuiet] = createSignal(strengthQuiet(props.profileId));
  return (
    <Show when={props.quest.offerStrength && !quiet()}>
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
              quietStrength(props.profileId);
              setQuiet(true);
            }}
          >
            {copy.strengthLater}
          </button>
        </div>
      </div>
    </Show>
  );
}
