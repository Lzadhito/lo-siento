import { Show } from "solid-js";
import { avatarSrc } from "../content/avatars";
import { crownOf } from "../content/crowns";

const SIZES = { small: { box: "w-8", letter: "text-sm" }, normal: { box: "w-11", letter: "text-lg font-bold" }, medium: { box: "w-16", letter: "text-3xl" }, large: { box: "w-24", letter: "text-4xl" } };

/**
 * A person's round avatar: the ready-made image they picked, or the first letter of their name. `crown` (0 to 6, FB-054) is
 * passed only for the person themselves, never for a friend. Always sits next to the name or a label, so it is hidden from screen readers.
 */
export function Avatar(props: { name: string | undefined; avatar: string | null | undefined; size?: keyof typeof SIZES; crown?: number }) {
  const size = () => SIZES[props.size ?? "normal"];
  return (
    <span class="avatar avatar-placeholder relative shrink-0" aria-hidden="true">
      <div class={`rounded-full bg-neutral text-neutral-content ${size().box}`}>
        <Show when={avatarSrc(props.avatar)} fallback={<span class={size().letter}>{initial(props.name)}</span>}>
          {(src) => <img src={src()} alt="" />}
        </Show>
      </div>
      <Show when={crownOf(props.crown ?? 0)}>{(c) => <img src={c().src} alt="" class="avatar-crown" data-crown={c().id} />}</Show>
    </span>
  );
}

/** First letter of the name for the avatar, or a neutral dot when there is none. */
export function initial(name: string | undefined): string {
  const first = name?.trim().charAt(0);
  return first ? first.toUpperCase() : "·";
}
