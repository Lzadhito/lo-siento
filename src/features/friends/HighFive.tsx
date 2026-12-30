import { Show } from "solid-js";
import type { FeedItem } from "../../data/types";
import { HIGH_FIVE } from "../../domain/friends/highFive";
import { cheer } from "./actions";
import * as copy from "./copy";
import { highFiveHand, middle, stamp } from "../../app/motion";

/** Tapped just now, so only that "Sent" stamps in, not the ones already there. */
const justSent = new Set<string>();

/** One tap on a friend's workout. `sent`: what I already sent. */
export function HighFive(props: { me: string; item: FeedItem; sent?: string }) {
  return (
    <Show
      when={props.sent}
      fallback={
        <button type="button" class="btn btn-secondary" aria-label={copy.highFiveFor(props.item.display_name)} onClick={(e) => {
          const from = middle(e.currentTarget);
          justSent.add(props.item.session_id);
          void cheer(props.me, props.item, HIGH_FIVE);
          highFiveHand(from, `w:${props.item.session_id}`);
        }}>
          <span aria-hidden="true">{HIGH_FIVE}</span> {copy.highFive}
        </button>
      }
    >
      <span ref={(el) => justSent.delete(props.item.session_id) && stamp(el)} aria-label="Your cheer" class="flex min-h-10 items-center font-bold">
        {props.sent} {copy.sent}
      </span>
    </Show>
  );
}
