import { Show } from "solid-js";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { readTraining } from "../session/history";
import { skillRows } from "../skill/data";
import { questOf, type Quest } from "./data";
import { Road } from "./Road";

/** FB-078: the road to the castle, edge to edge at the top of Home. Its place is kept while the data loads, so nothing jumps. */
export function HomeRoad(props: { profile: Profile }) {
  const quest = useLiveQuery<Quest | null>(async () => questOf(await readTraining(props.profile.id)), null);
  const training = useLiveQuery(async () => (await skillRows(props.profile.id)).some((r) => !r.unlocked_at), false);
  return (
    <div class="home-road">
      <div class="mx-auto aspect-[326/258] w-full max-w-[430px]">
        <Show when={quest()}>{(q) => <Road profile={props.profile} steps={q().steps} at={q().path.at} skill={training()} wide />}</Show>
      </div>
    </div>
  );
}
