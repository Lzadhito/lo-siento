import type { JSX } from "@solidjs/web";
import { roll } from "../../app/motion";

/**
 * FB-047: every row of the set list uses these columns (set, kg, reps, ✓), so a set fits on one line of a 360 px phone
 * with air between the parts. The reps column starts further in, so kg and reps read as two separate things.
 */
export const setRow = "grid grid-cols-[1rem_minmax(0,1.2fr)_minmax(0,1fr)_2rem] items-center gap-3 px-2 [&>:nth-child(3)]:pl-4";

/** A small round − or +. The tap area is bigger than the 22 px circle: 36 px wide and 44 px tall (measured from inside the 2 px border). */
function Round(props: { label: string; children: JSX.Element; onClick: () => void }) {
  return (
    <button
      type="button"
      class="btn btn-circle btn-step relative size-5.5 min-h-0 shrink-0 text-xs after:absolute after:-inset-x-[9px] after:-inset-y-[13px] after:content-['']"
      aria-label={props.label}
      onClick={props.onClick}
    >
      {props.children}
    </button>
  );
}

function Stepper(props: { less: string; more: string; onLess: () => void; onMore: () => void; children: JSX.Element }) {
  let box: HTMLDivElement | undefined;
  /** The change first, then the number rolls the way it went (FB-086). */
  const tap = (change: () => void, direction: 1 | -1) => {
    change();
    roll(box?.querySelector("input, strong"), direction);
  };
  return (
    <div ref={box} class="flex w-full items-center justify-between gap-0.5">
      <Round label={props.less} onClick={() => tap(props.onLess, -1)}>
        −
      </Round>
      {props.children}
      <Round label={props.more} onClick={() => tap(props.onMore, 1)}>
        +
      </Round>
    </div>
  );
}

type KgProps = {
  /** Names the set in the labels, such as "Set 2". */
  of: string;
  text: string;
  /** A dim hint while empty, instead of "Body". */
  placeholder?: string;
  onLighter: () => void;
  onHeavier: () => void;
  /** While typing. */
  onInput?: (text: string) => void;
  /** When the person leaves the field after typing. */
  onChange?: (input: HTMLInputElement) => void;
};

/** One set's weight: − and +, or tap the number to type any weight (FB-035). 16 px text, so iOS doesn't zoom the page in. */
export function KgStepper(props: KgProps) {
  return (
    <Stepper less={`${props.of} lighter`} more={`${props.of} heavier`} onLess={props.onLighter} onMore={props.onHeavier}>
      <input
        type="text"
        inputmode="decimal"
        autocomplete="off"
        class={`h-9 w-0 min-w-0 flex-1 rounded-md bg-transparent text-center text-base font-bold underline decoration-dotted decoration-1 underline-offset-4 ${props.placeholder ? "placeholder:text-base-content/50" : "placeholder:text-base-content"}`}
        aria-label={`${props.of} weight in kg`}
        placeholder={props.placeholder ?? "Body"}
        value={props.text}
        onFocus={(e) => e.currentTarget.select()}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        onInput={(e) => props.onInput?.(e.currentTarget.value)}
        onChange={(e) => props.onChange?.(e.currentTarget)}
      />
    </Stepper>
  );
}

/** One set's reps, or seconds for a timed exercise. */
export function RepsStepper(props: { value: number; timed: boolean; onChange: (to: number) => void }) {
  const unit = () => (props.timed ? "seconds" : "reps");
  return (
    <Stepper less={`Fewer ${unit()}`} more={`More ${unit()}`} onLess={() => props.onChange(Math.max(1, props.value - 1))} onMore={() => props.onChange(props.value + 1)}>
      <strong class="min-w-0 flex-1 text-center text-base" aria-live="polite">
        {props.value}
        <span class="sr-only">{` ${unit()}`}</span>
      </strong>
    </Stepper>
  );
}
