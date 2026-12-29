import { For } from "solid-js";
import { Avatar } from "../../app/Avatar";
import type { FriendEntry } from "../../data/types";

/** Friends as pictures to tap. `one`: picking another lets go of the first. */
export function FriendPick(props: { label: string; friends: FriendEntry[]; picked: readonly string[]; one?: boolean; onPick: (ids: string[]) => void }) {
  const tap = (id: string) => {
    const on = props.picked.includes(id);
    props.onPick(props.one ? [id] : on ? props.picked.filter((p) => p !== id) : [...props.picked, id]);
  };
  return (
    <div class="grid grid-cols-4 gap-1" role="group" aria-label={props.label}>
      <For each={props.friends}>
        {(f) => {
          const on = () => props.picked.includes(f.user_id);
          return (
            <button type="button" aria-pressed={on() ? "true" : "false"} class={`flex min-w-0 flex-col items-center gap-2 rounded-2xl border-3 px-1 py-2 ${on() ? "border-(--ink) bg-accent text-accent-content" : "border-transparent"}`} onClick={() => tap(f.user_id)}>
              <Avatar name={f.display_name} avatar={f.avatar} />
              <span class="w-full truncate text-center text-sm font-bold">{f.display_name}</span>
            </button>
          );
        }}
      </For>
    </div>
  );
}
