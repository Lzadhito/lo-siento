import { For } from "solid-js";
import { HIGH_FIVE } from "../../domain/friends/highFive";
import * as copy from "./copy";

/** One big high five, and the older emoji next to each other below it. */
export function CheerButtons(props: { onCheer: (emoji: string) => void }) {
  return (
    <span class="flex flex-col gap-2">
      <button type="button" class="btn btn-primary w-full" onClick={() => props.onCheer(HIGH_FIVE)}>
        <span aria-hidden="true">{HIGH_FIVE}</span> {copy.highFive}
      </button>
      <span class="flex justify-between">
        <For each={copy.cheers}>
          {(emoji) => (
            <button type="button" class="btn btn-ghost flex-1 text-2xl" aria-label={`Cheer ${emoji}`} onClick={() => props.onCheer(emoji)}>
              {emoji}
            </button>
          )}
        </For>
      </span>
    </span>
  );
}
