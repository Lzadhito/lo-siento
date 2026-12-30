import { For, Show } from "solid-js";
import { Avatar } from "../../app/Avatar";
import { crownOf } from "../../content/crowns";
import type { Profile } from "../../data/types";
import { PATH_REWARD_STEPS, PATH_STEPS, PATH_STOPS } from "../../domain/constants";
import { castleCrown, crownStage } from "../../domain/quest/crown";
import { CarryArt } from "../skill/SkillArt";
import { Castle, Tree } from "./Scenery";

// FB-054: the twelve steps as a road to a castle. Colors (day and night) are the .road-* classes in styles.css.
const W = 326;
const H = 258;
type Point = readonly [number, number];
/** Where steps 1 to 12 are on the picture. */
const STEPS: readonly Point[] = [[34, 226], [86, 232], [140, 226], [194, 230], [246, 222], [290, 196], [250, 170], [198, 176], [146, 170], [94, 164], [60, 130], [112, 112]];
const CASTLE: readonly Point[] = [[196, 108], [262, 100]];
/** Where the avatar waits before the first step. */
const START: Point = [20, 208];
/** The same on the wide road, where the avatar is bigger and must stay inside the screen. */
const WIDE_START: Point = [26, 208];

/** A smooth line through the points. */
function curve(points: readonly Point[]): string {
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))]!;
  let d = `M${at(0)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`;
  }
  return d;
}
const ROAD = curve([...STEPS, ...CASTLE]);

const has = (list: readonly number[], n: number) => list.includes(n);

/** Where the avatar stands on the wide road, in the picture's own units (326 wide). 0 is before the first step. */
export const placeOf = (at: number): Point => (at > 0 ? STEPS[at - 1]! : WIDE_START);
export const ROAD_WIDTH = W;

/** The person's avatar on their step, chests where a treat waits, and the next crown at the castle. `steps` is the total; `at` the step on this road. `wide` is Home's: edge to edge, no frame, a bigger avatar. `arriving` is the finish moment before the avatar lands: the step still looks undone and the avatar wears `crown`. */
export function Road(props: { profile: Profile; steps: number; at: number; wide?: boolean; arriving?: boolean; crown?: number; /** FB-088: a skill is being trained, so the castle holds it. */ skill?: boolean }) {
  const me = () => (props.at > 0 ? STEPS[props.at - 1]! : props.wide ? WIDE_START : START);
  // After the 12th step the picture still shows the finished road, so the castle is the one of the road that ends here.
  const castle = () => (props.at === PATH_STEPS ? { stage: crownStage(props.steps), thisRoad: true } : castleCrown(props.steps));
  return (
    <div class={`road relative w-full overflow-hidden ${props.wide ? "road-wide" : ""}`} role="img" aria-label={`Step ${props.at} of ${PATH_STEPS}`}>
      <svg viewBox={`0 0 ${W} ${H}`} class="block w-full" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
        <rect width={W} height={H} class="road-sky" />
        <g class="road-day" fill="#fff">
          <path d="M32 46Q22 34 36 30Q42 16 56 24Q72 18 74 32Q86 38 76 46Z" />
          <path d="M96 68Q89 60 99 57Q103 47 113 53Q124 49 126 58Q134 63 127 68Z" opacity="0.8" />
        </g>
        <g class="road-night">
          <path d="M100 22a15 15 0 1 0 12 24a12 12 0 0 1 -12 -24Z" fill="#ffe996" />
          <For each={[[40, 30], [70, 58], [140, 24], [24, 74], [178, 18]] as Point[]}>{([x, y]) => <circle cx={x} cy={y} r="1.8" fill="#fff" />}</For>
        </g>
        <path d="M0 92Q70 56 150 88T326 66V258H0Z" class="road-hill-1" />
        <path d="M0 128Q60 84 160 98T326 92V258H0Z" class="road-hill-2" />
        <path d="M0 196Q110 160 220 192T326 178V258H0Z" class="road-hill-3" />
        <path d={ROAD} class="road-line" fill="none" stroke-width="27" />
        <path d={ROAD} class="road-way" fill="none" stroke-width="21" />
        <Castle at={[230, 42]} />
        <For each={[[22, 166], [308, 236], [150, 136], [20, 104]] as Point[]}>
          {(at) => <Tree at={at} />}
        </For>
        <For each={STEPS.map((p, i) => ({ n: i + 1, x: p[0], y: p[1] }))}>
          {(s) => (
            <Show when={s.n !== props.at || props.arriving}>
              <g transform={`translate(${s.x} ${s.y})`} class="road-line">
                <Mark n={s.n} done={s.n < props.at || (s.n === props.at && !props.arriving)} />
              </g>
            </Show>
          )}
        </For>
        <g transform="translate(160 58)" class="road-line">
          <path d="M-27 -22H27Q32 -22 32 -17V17Q32 22 27 22H7L0 31L-7 22H-27Q-32 22 -32 17V-17Q-32 -22 -27 -22Z" fill="#fff" stroke-width="3" />
          <Show
            when={props.skill}
            fallback={<image href={crownOf(castle().stage)?.src} x="-25" y="-19" width="50" height="38" class={castle().thisRoad ? "" : "crown-ahead"} data-castle={crownOf(castle().stage)?.id} />}
          >
            <g transform="translate(0 4) scale(.46)" data-castle="skill">
              <CarryArt avatar={props.profile.avatar} />
            </g>
          </Show>
        </g>
      </svg>
      <span class="road-me" style={{ left: `${(me()[0] / W) * 100}%`, top: `${((me()[1] + 7) / H) * 100}%` }}>
        <Avatar name={props.profile.display_name} avatar={props.profile.avatar} size={props.wide ? "normal" : "small"} crown={props.crown ?? crownStage(props.steps)} />
      </span>
    </div>
  );
}

/** What stands on a step: a treasure chest for the person's own treat, a flag on the other stops, else a stone. */
function Mark(props: { n: number; done: boolean }) {
  if (props.n < PATH_STEPS && has(PATH_REWARD_STEPS, props.n))
    return (
      <g transform="translate(0 -3)" stroke-width="2.5">
        <path d="M-14 -2Q-14 -14 0 -14Q14 -14 14 -2Z" fill="#c9774a" transform={props.done ? "translate(0 -5) rotate(-12)" : undefined} />
        <Show when={props.done}>
          <path d="M-12 -4H12L8 -10H-8Z" fill="#ffe996" stroke="none" />
        </Show>
        <rect x="-14" y="-3" width="28" height="15" rx="2.5" fill="#d98146" />
        <rect x="-4" y="-6" width="8" height="10" rx="2" fill="#ffd35c" stroke-width="2" />
      </g>
    );
  if (props.n < PATH_STEPS && has(PATH_STOPS, props.n))
    return (
      <g stroke-width="2.5">
        <path d="M-5 9V-22" stroke-width="3" />
        <path d="M-5 -22H15L9 -15L15 -8H-5Z" fill={props.done ? "#ffcf4d" : "#fff"} />
      </g>
    );
  return <circle r="7.5" class={props.done ? "road-stone-done" : "road-stone"} stroke-width="2.5" />;
}
