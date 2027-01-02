import { createSignal, Show } from "solid-js";
import { KgStepper, RepsStepper, setRow } from "./SetSteppers";
import { parseLoad, stepDown, stepUp, type EquipmentKind, type Load } from "../../domain/progression/progression";

type Props = {
  /** Core moves and hangs have no weight to fix. */
  takesKg: boolean;
  setNo: number;
  load: Load;
  reps: number;
  kind: EquipmentKind;
  timed: boolean;
  onSave: (load: Load, reps: number) => Promise<void>;
  onCancel: () => void;
  /** FB-105: on a finished workout a set can also be removed. */
  onRemove?: () => void;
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
    <div class="rounded-box bg-base-200 pt-1" role="group" aria-label={`Edit set ${props.setNo}`}>
      <div class={setRow}>
        <span class="text-center text-sm font-semibold">{props.setNo}</span>
        <Show when={props.takesKg} fallback={<span class="text-center text-sm opacity-70">Body</span>}>
          <KgStepper
            of={`Set ${props.setNo}`}
            text={text()}
            onLighter={() => step(stepDown)}
            onHeavier={() => step(stepUp)}
            onInput={(t) => {
              setText(t);
              setHint(false);
            }}
          />
        </Show>
        <RepsStepper value={reps()} timed={props.timed} onChange={setReps} />
        <button type="button" class="btn btn-circle btn-step btn-primary relative after:absolute after:-inset-2 after:content-[''] size-8 min-h-0 justify-self-center" aria-label="Save" onClick={save}>
          ✓
        </button>
      </div>
      <div class="flex items-center justify-between gap-2 pl-3">
        <p class="text-sm" role={hint() ? "status" : undefined}>
          {hint() ? "Try a number like 7.5." : `Fix set ${props.setNo}, then tap ✓`}
        </p>
        <div class="flex shrink-0">
          <Show when={props.onRemove}>
            <button type="button" class="btn btn-ghost btn-sm" onClick={() => props.onRemove!()}>
              Remove set
            </button>
          </Show>
          <button type="button" class="btn btn-ghost btn-sm" onClick={props.onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
