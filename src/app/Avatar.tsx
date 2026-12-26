import { Show } from "solid-js";
import { avatarSrc } from "../content/avatars";

/** A person's round avatar: the ready-made image they picked, or the first letter of their name. Always sits next to the name or a label, so it is hidden from screen readers. */
export function Avatar(props: { name: string | undefined; avatar: string | null | undefined; large?: boolean }) {
  return (
    <span class="avatar avatar-placeholder shrink-0" aria-hidden="true">
      <div class={`rounded-full bg-neutral text-neutral-content ${props.large ? "w-24" : "w-11"}`}>
        <Show when={avatarSrc(props.avatar)} fallback={<span class={props.large ? "text-4xl" : "text-lg font-bold"}>{initial(props.name)}</span>}>
          {(src) => <img src={src()} alt="" />}
        </Show>
      </div>
    </span>
  );
}

/** First letter of the name for the avatar, or a neutral dot when there is none. */
export function initial(name: string | undefined): string {
  const first = name?.trim().charAt(0);
  return first ? first.toUpperCase() : "·";
}
