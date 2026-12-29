import { Show } from "solid-js";

// Shared by the road on Home (FB-054) and the road to the throne in onboarding (FB-076). Colors are the .road-* classes.

export function Castle(props: { at: readonly [number, number]; scale?: number; flag?: boolean }) {
  const tower = (x: number, y: number, w: number) => (
    <>
      <rect x={x} y={y} width={w} height="50" class="road-wall" />
      <path d={`M${x - 5} ${y}L${x + w / 2} ${y - 26}L${x + w + 5} ${y}Z`} fill="#ff7d6b" />
      <rect x={x + w / 2 - 3} y={y + 9} width="6" height="10" rx="3" class="road-window" stroke="none" />
    </>
  );
  return (
    <g transform={`translate(${props.at[0]} ${props.at[1]}) scale(${props.scale ?? 1})`} class="road-line" stroke-width="3">
      {tower(20, -4, 24)}
      <Show when={props.flag}>
        <path d="M32 -30V-46" />
        <path d="M32 -46H48L43 -40L48 -34H32Z" fill="#ffcf4d" />
      </Show>
      <path d="M-16 60V7h12v9h12v-9h12v9h14v-9h12v9h12v-9h12V60Z" class="road-wall" />
      {tower(-32, 10, 22)}
      {tower(64, 10, 22)}
      <path d="M16 60V44Q27 30 38 44V60Z" fill="#a85a3a" />
    </g>
  );
}

export function Tree(props: { at: readonly [number, number]; scale?: number }) {
  return (
    <g transform={`translate(${props.at[0]} ${props.at[1]}) scale(${props.scale ?? 1})`} class="road-line">
      <path d="M0 0v8" stroke-width="4" />
      <circle cy="-6" r="10" class="road-tree" stroke-width="2.5" />
    </g>
  );
}
