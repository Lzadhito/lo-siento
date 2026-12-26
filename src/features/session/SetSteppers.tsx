import type { JSX } from "@solidjs/web";

/**
 * FB-047: every row of the set list uses these columns (set, kg, reps, ✓), so a set fits on one line of a 360 px phone.
 * The buttons are narrow but as tall as the row, to stay easy to hit.
 */
export const setRow = "grid grid-cols-[1.25rem_minmax(0,1.25fr)_minmax(0,1fr)_2.75rem] items-center gap-1.5 px-1.5";

/** − and + around a value. `small` is for the sets that aren't up yet. */
function Stepper(props: { less: string; more: string; small?: boolean; onLess: () => void; onMore: () => void; children: JSX.Element }) {
  const button = () => `btn join-item w-8 shrink-0 px-0 ${props.small ? "h-8" : "h-11"}`;
  return (
    <div class="join w-full">
      <button type="button" class={button()} aria-label={props.less} onClick={props.onLess}>
        −
      </button>
      {props.children}
      <button type="button" class={button()} aria-label={props.more} onClick={props.onMore}>
        +
      </button>
    </div>
  );
}

type KgProps = {
  /** Names the set in the labels, such as "Set 2". */
  of: string;
  text: string;
  small?: boolean;
  /** Shown while empty. */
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
    <Stepper less={`${props.of} lighter`} more={`${props.of} heavier`} small={props.small} onLess={props.onLighter} onMore={props.onHeavier}>
      <input
        type="text"
        inputmode="decimal"
        autocomplete="off"
        class={`input join-item min-w-0 flex-1 px-0 text-center text-base font-bold ${props.small ? "h-8" : "h-11"}`}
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
      <strong class="join-item flex h-11 min-w-0 flex-1 items-center justify-center border-y-3 border-(--ink) bg-base-100 text-base" aria-live="polite">
        {props.value}
        <span class="sr-only"> {unit()}</span>
      </strong>
    </Stepper>
  );
}
