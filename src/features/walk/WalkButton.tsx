import { Show } from "solid-js";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { timerIsCurrent, walkLevel } from "../../domain/walk/walk";
import { readTraining, type Training } from "../session/history";
import * as copy from "./copy";
import { readTimer } from "./timer";

/** Home: a walk next to the gym session, at the person's own length. */
export function WalkButton(props: { profile: Profile }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const timer = readTimer(props.profile.id);
  const running = timer !== null && timerIsCurrent(timer.startedAt, new Date());
  return (
    <Show when={training()}>
      {(t) => (
        <a href="/walk" class="btn btn-secondary btn-lg w-full">
          {running ? copy.resume : copy.homeButton(walkLevel(t().walks, new Date()).minutes)}
        </a>
      )}
    </Show>
  );
}
