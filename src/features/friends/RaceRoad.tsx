import { For } from "solid-js";
import { Avatar } from "../../app/Avatar";
import type { Person } from "../../data/types";
import { onRoad } from "../../domain/friends/race";
import { Castle } from "../quest/Scenery";

const W = 352;
const H = 250;
const way = "M20 222H280Q330 222 318 180Q310 158 250 158H120Q60 156 62 128Q66 104 130 104H262";

/** The road to the castle with everyone on it. `share`: 0 at the start, 1 at the castle. */
export function RaceRoad(props: { label: string; racers: { person: Pick<Person, "display_name" | "avatar">; share: number }[] }) {
  // Two on the same spot stand side by side.
  const at = (i: number) => {
    const [x, y] = onRoad(props.racers[i]!.share);
    const first = onRoad(props.racers[0]!.share);
    const close = i > 0 && Math.hypot(x - first[0], y - first[1]) < 40;
    return [close ? first[0] + 42 : x, close ? first[1] : y] as const;
  };
  return (
    <div class="friend-hills relative aspect-[352/250] w-full overflow-hidden border-b-3 border-(--ink)" role="img" aria-label={props.label}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" class="absolute inset-0 size-full" aria-hidden="true">
        <rect width={W} height={H} class="road-sky" />
        <path d="M30 60h54a13 13 0 00-6-25 20 20 0 00-37 2 13 13 0 00-11 23z" fill="#fff" opacity="0.9" />
        <path d="M0 120Q90 80 190 110T352 95V250H0Z" class="road-hill-2" />
        <path d="M0 190Q120 160 230 186T352 176V250H0Z" class="road-hill-3" />
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d={way} class="road-line" stroke-width="34" />
          <path d={way} class="road-way" stroke-width="28" />
        </g>
        <Castle at={[256, 56]} flag />
      </svg>
      <For each={props.racers.map((_, i) => i)}>
        {(i) => (
          <span data-racer={i} class="absolute -translate-x-1/2 -translate-y-2/3" style={{ left: `${(at(i)[0] / W) * 100}%`, top: `${(at(i)[1] / H) * 100}%` }}>
            <Avatar name={props.racers[i]!.person.display_name} avatar={props.racers[i]!.person.avatar} />
          </span>
        )}
      </For>
    </div>
  );
}
