import { createSignal, Show } from "solid-js";
import { parseAmount, scaleAmount, type Amount } from "../../domain/nutrition/portion";
import * as copy from "./copy";
import { roll } from "../../app/motion";

/** What the picker needs: numbers for the usual amount, and how that amount is measured. */
export type AmountBase = Amount & {
  name: string;
  verified: boolean;
  /** Grams for catalog food (numbers are per `usual` grams); servings for saved food (per 1). */
  unit: "g" | "servings";
  usual: number;
  /** Shown as the usual portion, e.g. "1 piece". */
  portion: string | null;
};

const limits = { g: { step: 10, max: 2000 }, servings: { step: 0.5, max: 20 } } as const;

/** FB-028: after picking a searched food, set how much before it is logged. Prefilled with the usual amount. */
export function AmountPicker(props: { base: AmountBase; onLog: (amount: number, button: Element) => void; onCancel: () => void }) {
  const [text, setText] = createSignal(String(props.base.usual));
  const { step, max } = limits[props.base.unit];
  const amount = () => parseAmount(text(), max);
  const numbers = () => {
    const a = amount();
    return a === null ? null : scaleAmount(props.base, a / props.base.usual);
  };
  const nudge = (dir: 1 | -1) => {
    const now = amount() ?? props.base.usual;
    const next = dir === 1 ? Math.floor(now / step) * step + step : Math.ceil(now / step) * step - step;
    setText(String(Math.min(max, Math.max(step, next))));
    roll(input, dir);
  };
  let input: HTMLInputElement | undefined;
  const label = props.base.unit === "g" ? "Grams" : "Servings";

  return (
    <form
      class="card bg-base-200 flex flex-col gap-3 p-4"
      aria-label="How much?"
      onSubmit={(e) => {
        e.preventDefault();
        const a = amount();
        if (a !== null) props.onLog(a, e.submitter ?? e.currentTarget);
      }}
    >
      <div>
        <h2 class="font-bold">
          {props.base.name}{" "}
          <Show when={!props.base.verified}>
            <span class="badge badge-ghost badge-sm">{copy.unverifiedBadge}</span>
          </Show>
        </h2>
        <p class="text-sm opacity-70">{copy.usualAmount(props.base.portion, props.base.usual, props.base.unit)}</p>
      </div>
      <div class="join w-full">
        <button type="button" class="btn btn-lg join-item" aria-label={`Less ${label.toLowerCase()}`} onClick={() => nudge(-1)}>
          −
        </button>
        <label class="input input-lg join-item w-full">
          <input
            ref={input}
            inputmode="decimal"
            aria-label={label}
            class="text-center"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            onFocus={(e) => e.currentTarget.select()}
          />
          <span class="label">{props.base.unit === "g" ? "g" : "x"}</span>
        </label>
        <button type="button" class="btn btn-lg join-item" aria-label={`More ${label.toLowerCase()}`} onClick={() => nudge(1)}>
          +
        </button>
      </div>
      <p class="text-lg font-bold" role="status" aria-label="Amount numbers">
        <Show when={numbers()} fallback={<span class="text-base font-normal opacity-70">{copy.amountHint(max, props.base.unit)}</span>}>
          {(n) => (
            <>
              {n().kcal} kcal · {n().protein_g} g protein
            </>
          )}
        </Show>
      </p>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" class="btn btn-ghost btn-lg" onClick={() => props.onCancel()}>
          Cancel
        </button>
        <button type="submit" class="btn btn-primary btn-lg" disabled={amount() === null}>
          Log it
        </button>
      </div>
    </form>
  );
}
