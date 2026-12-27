/** The Swap button on an exercise card and on the core card. */
export const SwapButton = (props: { label?: string; onClick: () => void }) => (
  <button type="button" class="btn ml-auto h-11 shrink-0" aria-label={props.label} onClick={props.onClick}>
    <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
    </svg>
    Swap
  </button>
);
