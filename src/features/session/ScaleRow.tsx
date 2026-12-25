/** One tap-able row of numbers. Always optional: tapping the picked number again clears it. */
export function ScaleRow(props: { label: string; numbers: readonly number[]; value: number | null; onPick: (n: number | null) => void; text?: (n: number) => string }) {
  return (
    <div class="join w-full" role="group" aria-label={props.label}>
      {props.numbers.map((n) => (
        <button
          type="button"
          class={`btn join-item flex-1 ${props.value === n ? "btn-primary" : ""}`}
          aria-pressed={String(props.value === n) as "true" | "false"}
          onClick={() => props.onPick(props.value === n ? null : n)}
        >
          {props.text?.(n) ?? n}
        </button>
      ))}
    </div>
  );
}
