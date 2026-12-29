import { For } from "solid-js";
import { sideQuests, WORKOUT } from "../../content";
import { ActivityIcon } from "../session/ActivityIcon";

/** FB-077: gym on its own row, then the sports. Any number can be on. Used by onboarding and Profile. */
export function QuestTiles(props: { picked: readonly string[]; onToggle: (id: string) => void }) {
  const tile = (id: string, name: string, shape: string) => (
    <button
      type="button"
      class={`btn ${shape} ${props.picked.includes(id) ? "btn-primary" : "btn-outline"}`}
      aria-pressed={props.picked.includes(id) ? "true" : "false"}
      onClick={() => props.onToggle(id)}
    >
      <ActivityIcon id={id} />
      <span class="whitespace-nowrap">{name}</span>
    </button>
  );
  return (
    <div class="flex flex-col gap-2">
      {tile(WORKOUT, "Gym", "btn-lg w-full")}
      <div class="grid grid-cols-4 gap-2">
        <For each={sideQuests.filter((q) => q.id !== WORKOUT)}>{(q) => tile(q.id, q.name, "h-auto min-w-0 flex-col gap-1 px-0 py-2 text-xs")}</For>
      </div>
    </div>
  );
}
