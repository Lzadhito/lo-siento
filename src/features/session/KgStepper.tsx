type Props = {
  /** Names the set in the labels, such as "Set 2". */
  of: string;
  text: string;
  small?: boolean;
  onLighter: () => void;
  onHeavier: () => void;
  /** While typing. */
  onInput?: (text: string) => void;
  /** When the person leaves the field after typing. */
  onChange?: (input: HTMLInputElement) => void;
};

/** One set's weight: − and +, or tap the number to type any weight (FB-035). 16 px text, so iOS doesn't zoom the page in. */
export function KgStepper(props: Props) {
  const button = () => `btn btn-square join-item shrink-0 ${props.small ? "btn-sm" : ""}`;
  return (
    <div class="join w-full">
      <button type="button" class={button()} aria-label={`${props.of} lighter`} onClick={props.onLighter}>
        −
      </button>
      <label class={`input join-item min-w-0 flex-1 gap-1 px-2 ${props.small ? "input-sm" : ""}`}>
        <input
          type="text"
          inputmode="decimal"
          autocomplete="off"
          class="w-full min-w-0 text-right text-base font-bold"
          aria-label={`${props.of} weight in kg`}
          placeholder="Body"
          value={props.text}
          onFocus={(e) => e.currentTarget.select()}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          onInput={(e) => props.onInput?.(e.currentTarget.value)}
          onChange={(e) => props.onChange?.(e.currentTarget)}
        />
        <span class="text-sm">kg</span>
      </label>
      <button type="button" class={button()} aria-label={`${props.of} heavier`} onClick={props.onHeavier}>
        +
      </button>
    </div>
  );
}
