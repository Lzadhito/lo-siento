import { createSignal, For, Show } from "solid-js";
import { classNameOf } from "../../content";
import type { ClassLog, Profile } from "../../data/types";
import { daysAgo } from "../../domain/classes/classes";
import { removeClass } from "./actions";
import { ClassSheet } from "./ClassSheet";
import { showClassToast } from "./ClassToast";
import * as copy from "./copy";

/** FB-026: under the Home calendar, the picked day's classes with Edit and Delete, and a way to add one for today or yesterday. */
export function ClassDay(props: { profile: Profile; day: string; classes: readonly ClassLog[] }) {
  const onDay = () => props.classes.filter((c) => c.done_on === props.day).sort((a, b) => a.done_at.localeCompare(b.done_at));
  /** What the sheet is open for: a class to change, or "new". */
  const [sheet, setSheet] = createSignal<ClassLog | "new" | null>(null);
  const [confirming, setConfirming] = createSignal<string | null>(null);
  const canAdd = () => [0, 1].includes(daysAgo(props.day, new Date()));

  async function remove(c: ClassLog) {
    if (confirming() !== c.id) return void setConfirming(c.id);
    setConfirming(null);
    await removeClass(c);
    showClassToast(copy.removed);
  }

  return (
    <>
      <Show when={onDay().length > 0}>
        <ul class="mt-2 flex flex-col gap-2 px-2" aria-label="Classes">
          <For each={onDay()}>
            {(c) => (
              <li>
                <p class="font-semibold">{classNameOf(c)}</p>
                <p class="text-sm opacity-70">{copy.details(c)}</p>
                <div class="mt-1 flex gap-2">
                  <button type="button" class="btn btn-sm" aria-label={`Edit ${classNameOf(c)}`} onClick={() => setSheet(c)}>
                    Edit
                  </button>
                  <button type="button" class="btn btn-sm btn-ghost" aria-label={`${confirming() === c.id ? copy.removeConfirm : copy.remove} ${classNameOf(c)}`} onClick={() => void remove(c)}>
                    {confirming() === c.id ? copy.removeConfirm : copy.remove}
                  </button>
                </div>
              </li>
            )}
          </For>
        </ul>
      </Show>
      <Show when={canAdd()}>
        <button type="button" class="btn btn-ghost btn-sm mt-1 self-start" onClick={() => setSheet("new")}>
          + {copy.addClass}
        </button>
      </Show>
      <Show when={sheet()} keyed>
        {(s) => (
          <ClassSheet
            profile={props.profile}
            classes={props.classes}
            editing={s === "new" ? undefined : s}
            day={props.day}
            onSaved={() => {
              setSheet(null);
              showClassToast(s === "new" ? copy.logged : copy.updated);
            }}
            onClose={() => setSheet(null)}
          />
        )}
      </Show>
    </>
  );
}
