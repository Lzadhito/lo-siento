import { Show } from "solid-js";
import { LEVELS, type LevelId } from "../../domain/profile/level";
import { steadyStart } from "../progress/copy";

/** FB-003 level cards with the steady reminder on top. Used by the profile form; onboarding has a shorter picker. */
export function LevelPicker(props: { picked: LevelId | ""; recommended: LevelId | ""; onPick: (id: LevelId) => void }) {
  return (
    <div class="flex flex-col gap-2">
      <p class="text-sm opacity-70">{steadyStart}</p>
      {LEVELS.map((t) => (
        <label class="label cursor-pointer items-start justify-start gap-3 whitespace-normal rounded-box border border-base-300 p-3 text-base-content">
          <input type="radio" name="level" class="radio mt-0.5 shrink-0" checked={props.picked === t.id} onChange={() => props.onPick(t.id)} />
          <span>
            <strong>{t.label}</strong>
            <Show when={props.recommended === t.id}> <span class="badge badge-primary badge-sm">Recommended</span></Show>
            <br />
            <span class="text-sm opacity-70">{t.why}</span>
          </span>
        </label>
      ))}
    </div>
  );
}
