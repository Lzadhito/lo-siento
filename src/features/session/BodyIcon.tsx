/**
 * FB-052: which part of the body a session trains. Our own drawing, inlined so it works offline: one faint figure,
 * with the trained part solid.
 */
const head = "M12 1.5a2.6 2.6 0 1 1 0 5.2a2.6 2.6 0 1 1 0 -5.2z";
const arms = "M6.6 8.2L4 14.8M17.4 8.2L20 14.8";
const torso = "M8 8h8l-1 8h-6z";
const legs = "M10 16.5L8.6 22.5M14 16.5L15.4 22.5";

const parts: Record<string, { fill?: string; stroke?: string }> = {
  upper: { fill: torso, stroke: arms },
  chest: { fill: "M8 8h8l-.5 4q-1.8 1-3.5 0q-1.7 1-3.5 0z" },
  legs: { fill: "M9 14.5h6l.3 3h-6.6z", stroke: legs },
  core: { fill: "M9 11.5h6l-.5 5h-5z" },
};

/** Decoration only: the button's label carries the name. */
export function BodyIcon(props: { id: string }) {
  return (
    <svg viewBox="0 0 24 24" class="size-12 shrink-0" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g opacity="0.3" stroke-width="2">
        <path d={head} />
        <path d={arms} />
        <path d={torso} />
        <path d={legs} />
      </g>
      <path d={parts[props.id]?.fill} fill="currentColor" stroke-width="1" />
      <path d={parts[props.id]?.stroke} stroke-width="2.6" />
    </svg>
  );
}
