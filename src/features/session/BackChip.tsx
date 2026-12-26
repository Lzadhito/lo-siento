import { Show } from "solid-js";
import type { Exercise } from "../../content";
import { notBackSafe } from "../safety/copy";

/** FB-019: says a move isn't back-safe. The move stays pickable: the person decides. */
export const BackChip = (props: { exercise: Pick<Exercise, "heavy_back"> }) => (
  <Show when={props.exercise.heavy_back}>
    <span class="badge badge-warning h-auto self-start py-0.5 font-semibold">{notBackSafe}</span>
  </Show>
);
