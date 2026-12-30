import { Show } from "solid-js";
import { avatarSrc } from "../../content/avatars";

// FB-088: drawings for skill quests, in the road's style (navy outline, flat fills). The person's own avatar does the carrying.

const INK = "var(--art-ink)";

function Head(props: { at: readonly [number, number]; r: number; avatar?: string | null }) {
  const [x, y] = [() => props.at[0], () => props.at[1]];
  return (
    <>
      <Show when={avatarSrc(props.avatar)} fallback={<circle cx={x()} cy={y()} r={props.r} fill="#ffcf4d" />}>
        {(src) => <image href={src()} x={x() - props.r} y={y() - props.r} width={props.r * 2} height={props.r * 2} style={{ "clip-path": "circle(50%)" }} />}
      </Show>
      <circle cx={x()} cy={y()} r={props.r} fill="none" stroke={INK} stroke-width="2.5" />
    </>
  );
}

/** Someone carrying a child up the stairs, as an svg group. It spans about -46..46 across and -50..42 down. */
export function CarryArt(props: { avatar?: string | null }) {
  return (
    <g stroke={INK} stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-44 40V28H-20V16H4V4H28V-8H46V40Z" fill="#ffe8c4" />
      <path d="M-10 -2L-13 15M2 -2L6 3" fill="none" stroke-width="7" />
      <path d="M-13 -24Q-4 -30 5 -24L6 0H-14Z" fill="#8fb0fa" />
      <path d="M4 -20Q18 -20 17 -6Q12 0 4 -4Z" fill="#ff9b7d" />
      <path d="M-9 -18Q0 -4 14 -7" fill="none" stroke-width="5" />
      <Head at={[-6, -36]} r={13} avatar={props.avatar} />
      <Head at={[14, -26]} r={9} avatar={props.avatar} />
    </g>
  );
}

export function CarryPicture(props: { avatar?: string | null; class?: string }) {
  return (
    <svg viewBox="-48 -52 96 96" class={props.class ?? "w-24"} aria-hidden="true">
      <CarryArt avatar={props.avatar} />
    </svg>
  );
}

/** The unlocked skill, as a round badge. */
export function CarryBadge(props: { avatar?: string | null; class?: string }) {
  return (
    <svg viewBox="-60 -60 120 120" class={props.class ?? "w-40"} aria-hidden="true">
      <circle r="55" fill="#fff3c4" stroke={INK} stroke-width="4" />
      <circle r="47" fill="#bfe3f7" stroke="#ffcf4d" stroke-width="6" />
      <g transform="translate(1 6) scale(.74)">
        <CarryArt avatar={props.avatar} />
      </g>
    </svg>
  );
}
