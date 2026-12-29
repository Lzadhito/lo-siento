import { For, Show } from "solid-js";
import { db } from "../../data/db";
import type { FeedItem } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { feedLine, shapeFeed, whenLabel } from "../../domain/friends/feed";
import * as copy from "./copy";

/** What this friend did lately, from the same shared feed as the Activity tab, where the cheers are (FB-061). */
export function FriendActivity(props: { user: string; now?: () => Date }) {
  const now = () => props.now?.() ?? new Date();
  const feed = useLiveQuery<FeedItem[]>(() => db.friend_feed.where("user_id").equals(props.user).toArray(), []);
  const items = () => shapeFeed(feed(), new Set([props.user]), now());
  return (
    <div class="card bg-base-200 p-4" aria-label={copy.activityTab}>
      <h2 class="font-bold">{copy.activityTab}</h2>
      <Show when={items().length > 0} fallback={<p class="mt-1 text-sm">{copy.activityEmpty}</p>}>
        <ul class="mt-2 flex flex-col gap-2">
          <For each={items()}>
            {(item) => (
              <li>
                <a href={`/friends/workout/${item.session_id}`} class="flex min-h-11 items-center justify-between gap-3">
                <span class="min-w-0">{feedLine(item)}</span>
                <span class="shrink-0 text-sm opacity-70">{whenLabel(item.finished_at, now())} ›</span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
