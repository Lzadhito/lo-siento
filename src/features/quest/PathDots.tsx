import { For } from "solid-js";
import { PATH_REWARD_STEPS, PATH_STEPS, PATH_STOPS } from "../../domain/constants";

const has = (list: readonly number[], n: number) => list.includes(n);

/** Twelve steps in two rows of six. Stops are bigger; the ones that hold the person's own reward show a gift. */
export function PathDots(props: { at: number }) {
  return (
    <ol class="grid w-full grid-cols-6 items-center justify-items-center gap-y-2" aria-label={`Step ${props.at} of ${PATH_STEPS}`}>
      <For each={Array.from({ length: PATH_STEPS }, (_, i) => i + 1)}>
        {(n) => (
          <li
            aria-hidden="true"
            class={`path-dot flex items-center justify-center rounded-full ${has(PATH_STOPS, n) ? "size-11 text-xl" : "size-7 text-xs"} ${n <= props.at ? "bg-success text-success-content" : "bg-base-100"} ${n === props.at ? "path-dot-now" : ""}`}
          >
            {has(PATH_REWARD_STEPS, n) ? "🎁" : has(PATH_STOPS, n) ? "⭐" : n <= props.at ? "✓" : ""}
          </li>
        )}
      </For>
    </ol>
  );
}
