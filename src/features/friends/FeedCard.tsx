import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { Avatar } from "../../app/Avatar";
import type { Person } from "../../data/types";

type Look = "workout" | "level" | "quiet" | "together" | "me";

/** The hills behind a friend's picture, in the colors of the road on Home. */
export function Hills(props: { look: Look; children: JSX.Element; class?: string; /** Across a whole card, where the cloud would be cut in half. */ wide?: boolean }) {
  return (
    <span class={`friend-hills friend-hills-${props.look} relative flex shrink-0 items-center justify-center overflow-hidden ${props.class ?? ""}`} aria-hidden="true">
      <svg viewBox="0 0 104 116" preserveAspectRatio="xMidYMax slice" class="absolute inset-0 size-full">
        <rect width="104" height="116" class="road-sky" />
        <Show when={!props.wide}>
          <path d="M12 26h26a7 7 0 00-3-13 11 11 0 00-20 1 7 7 0 00-3 12z" fill="#fff" opacity="0.9" />
        </Show>
        <path d="M0 78Q34 58 66 74T104 66V116H0Z" class="road-hill-2" />
        <path d="M0 96Q44 80 104 92V116H0Z" class="road-hill-3" />
      </svg>
      <span class="relative flex items-center">{props.children}</span>
    </span>
  );
}

/** FB-083: one slim, wide card of the feed: who on the left, what and one button on the right. */
export function FeedCard(props: { look: Look; people: Pick<Person, "display_name" | "avatar">[]; title: string; /** Where a tap on the card goes. */ href?: string; sub?: string; /** FB-087: names the card, so a hand can find its picture. */ card?: string; ref?: (el: HTMLDivElement) => void; children?: JSX.Element }) {
  const two = () => props.people.slice(0, 2);
  return (
    <div ref={(el: HTMLDivElement) => props.ref?.(el)} data-card={props.card} class={`card relative flex-row overflow-hidden bg-base-200 ${props.ref ? "rises" : ""}`}>
      <Hills look={props.look} class="w-24 border-r-3 border-(--ink)">
        <span class="flex items-center" data-who>
          <For each={two()}>
            {(p, i) => (
              <span class={i() > 0 ? "-ml-3" : ""}>
                <Avatar name={p.display_name} avatar={p.avatar} size={two().length > 1 ? "normal" : "medium"} />
              </span>
            )}
          </For>
        </span>
      </Hills>
      <span class="flex min-h-26 min-w-0 flex-1 flex-col justify-between gap-2 p-3">
        <span class="flex flex-col">
          <h2 class="text-lg leading-tight wrap-anywhere">
            <Show when={props.href} fallback={props.title}>
              {/* Covers the whole card, under its button. */}
              <a href={props.href} class="after:absolute after:inset-0">
                {props.title}
              </a>
            </Show>
          </h2>
          <Show when={props.sub}>
            <span class="text-sm">{props.sub}</span>
          </Show>
        </span>
        <span class="flex justify-end"><span class="relative z-1">{props.children}</span></span>
      </span>
    </div>
  );
}
