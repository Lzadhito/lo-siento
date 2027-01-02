import { createSignal, For, Show } from "solid-js";
import { classNameOf, findMove } from "../../content";
import type { ClassLog, Profile } from "../../data/types";
import { removeClass } from "./actions";
import { ClassSheet } from "./ClassSheet";
import { showClassToast } from "./ClassToast";
import { WalkSheet } from "../walk/WalkSheet";
import * as walkCopy from "../walk/copy";
import * as copy from "./copy";

/** FB-026: under the Home calendar, the picked day's classes and walks with Edit and Delete. Adding is done on Today (FB-099 removed the calendar button). */
export function ClassDay(props: { profile: Profile; day: string; classes: readonly ClassLog[]; walks: readonly ClassLog[] }) {
  const onDay = () => [...props.classes, ...props.walks].filter((c) => c.done_on === props.day).sort((a, b) => a.done_at.localeCompare(b.done_at));
  /** The class or walk being edited, if any. */
  const [sheet, setSheet] = createSignal<ClassLog | null>(null);
  const [confirming, setConfirming] = createSignal<string | null>(null);

  async function remove(c: ClassLog) {
    if (confirming() !== c.id) return void setConfirming(c.id);
    setConfirming(null);
    await removeClass(c);
    showClassToast(findMove(c.class_type) ? walkCopy.removed : copy.removed);
  }

  return (
    <>
      <Show when={onDay().length > 0}>
        <ul class="mt-2 flex flex-col gap-2 px-2" aria-label="Classes">
          <For each={onDay()}>
            {(c) => (
              <li>
                <p class="font-semibold">{classNameOf(c)}</p>
                <p class="text-sm opacity-70">{findMove(c.class_type) ? walkCopy.details(c) : copy.details(c)}</p>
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
      <Show when={sheet()} keyed>
        {(s) =>
          findMove(s.class_type) ? (
            <WalkSheet
              profile={props.profile}
              editing={s}
              onSaved={(message) => {
                setSheet(null);
                showClassToast(message);
              }}
              onClose={() => setSheet(null)}
            />
          ) : (
          <ClassSheet
            profile={props.profile}
            classes={props.classes}
            editing={s}
            day={props.day}
            onSaved={() => {
              setSheet(null);
              showClassToast(copy.updated);
            }}
            onClose={() => setSheet(null)}
          />
          )
        }
      </Show>
    </>
  );
}
