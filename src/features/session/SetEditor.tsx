import { createSignal, Show } from "solid-js";
import { parseLoad, stepDown, stepUp, type EquipmentKind, type Load } from "../../domain/progression/progression";

type Props = {
  setNo: number;
  load: Load;
  reps: number;
  kind: EquipmentKind;
  timed: boolean;
  /** The exercise never takes a weight, so only the reps can be wrong. */
  noLoad: boolean;
  onSave: (load: Load, reps: number) => Promise<void>;
  onCancel: () => void;
};

const textOf = (load: Load) => (load === "bodyweight" ? "" : String(load));

/** FB-042: corrects the kg and reps of a set that was already checked off. Nothing changes until Save. */
export function SetEditor(props: Props) {
  // The starting numbers are read once: this opens fresh for each correction.
  const [text, setText] = createSignal(textOf(props.load));
  const [reps, setReps] = createSignal(props.reps);
  const [hint, setHint] = createSignal(false);
  /** An empty field shows "Body", so that is what it saves, except on a machine that had a weight. */
  const load = (): Load | null => {
    if (text().trim() !== "") return parseLoad(text(), props.kind);
    return props.kind !== "machine" || props.load === "bodyweight" ? "bodyweight" : null;
  };
  const step = (move: typeof stepUp) => {
    setText(textOf(move(load() ?? props.load, props.kind)));
    setHint(false);
  };
  const save = () => {
    const to = load();
    if (to === null) setHint(true);
    else void props.onSave(to, reps());
  };

  return (
    <div class="flex flex-col gap-3 rounded-box bg-base-200 p-3" role="group" aria-label={`Edit set ${props.setNo}`}>
      <p class="text-sm font-semibold">Edit set {props.setNo}</p>
      <Show when={!props.noLoad}>
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm">Weight</span>
          <div class="join">
            <button type="button" class="btn btn-square join-item" aria-label="Lighter" onClick={() => step(stepDown)}>
              −
            </button>
            <label class="input join-item w-28 gap-1 px-2">
              <input
                type="text"
                inputmode="decimal"
                autocomplete="off"
                class="w-full min-w-0 text-right text-base font-bold"
                aria-label={`Set ${props.setNo} weight in kg`}
                placeholder="Body"
                value={text()}
                onFocus={(e) => e.currentTarget.select()}
                onInput={(e) => {
                  setText(e.currentTarget.value);
                  setHint(false);
                }}
              />
              <span class="text-sm">kg</span>
            </label>
            <button type="button" class="btn btn-square join-item" aria-label="Heavier" onClick={() => step(stepUp)}>
              +
            </button>
          </div>
        </div>
        <Show when={hint()}>
          <p class="text-right text-sm" role="status">
            Try a number like 7.5.
          </p>
        </Show>
      </Show>
      <div class="flex items-center justify-between gap-2">
        <span class="text-sm">{props.timed ? "Seconds" : "Reps"}</span>
        <div class="join">
          <button type="button" class="btn btn-square join-item" aria-label={props.timed ? "Fewer seconds" : "Fewer reps"} onClick={() => setReps(Math.max(1, reps() - 1))}>
            −
          </button>
          <strong class="join-item flex w-28 items-center justify-center border border-base-300 bg-base-100" aria-live="polite">
            {reps()}
          </strong>
          <button type="button" class="btn btn-square join-item" aria-label={props.timed ? "More seconds" : "More reps"} onClick={() => setReps(reps() + 1)}>
            +
          </button>
        </div>
      </div>
      <div class="flex gap-2">
        <button type="button" class="btn btn-ghost flex-1" onClick={props.onCancel}>
          Cancel
        </button>
        <button type="button" class="btn btn-primary flex-1" onClick={save}>
          Save
        </button>
      </div>
    </div>
  );
}
