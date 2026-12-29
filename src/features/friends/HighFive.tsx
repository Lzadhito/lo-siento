import { Show } from "solid-js";
import type { FeedItem } from "../../data/types";
import { HIGH_FIVE } from "../../domain/friends/highFive";
import { cheer } from "./actions";
import * as copy from "./copy";

/** One tap on a friend's workout. `sent`: what I already sent. */
export function HighFive(props: { me: string; item: FeedItem; sent?: string }) {
  return (
    <Show
      when={props.sent}
      fallback={
        <button type="button" class="btn btn-secondary" aria-label={copy.highFiveFor(props.item.display_name)} onClick={() => void cheer(props.me, props.item, HIGH_FIVE)}>
          <span aria-hidden="true">{HIGH_FIVE}</span> {copy.highFive}
        </button>
      }
    >
      <span aria-label="Your cheer" class="flex min-h-10 items-center font-bold">
        {props.sent} {copy.sent}
      </span>
    </Show>
  );
}
