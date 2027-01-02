import { For, Show } from "solid-js";
import type { Part, ShieldIcon } from "../../content/shields";
import type { Emblem } from "../../domain/shields/shields";
import { bodyPaths } from "../session/BodyIcon";
import * as copy from "./copy";
import { gameIcons, type GameIcon } from "./icons";

/** The outline, in a 200 x 222 box. */
const OUTLINE = "M100 8Q140 26 190 22V110Q190 180 100 214Q10 180 10 110V22Q60 26 100 8Z";
const COLORS = ["var(--color-primary)", "var(--color-accent)", "var(--color-secondary)", "var(--sticker-5)"];
type Box = [x: number, y: number, w: number, h: number];
const LAYOUT: Record<number, { boxes: Box[]; lines: string }> = {
  3: { boxes: [[10, 0, 90, 112], [100, 0, 90, 112], [10, 112, 180, 110]], lines: "M100 0V112M0 112H200" },
  4: { boxes: [[10, 0, 90, 112], [100, 0, 90, 112], [10, 112, 90, 110], [100, 112, 90, 110]], lines: "M100 0V222M0 112H200" },
};
/** Where the icon and name of each part sit, clear of the middle emblem. */
const SPOTS: Record<number, [number, number][]> = { 3: [[54, 58], [146, 58], [100, 164]], 4: [[54, 60], [146, 60], [56, 148], [144, 148]] };

const ICON_SIZE = 40;
const isNumber = (icon: ShieldIcon) => /^\d$/.test(icon);

/** A day's icon at (x, y) in the shield's box. The back is our own drawing: the Game Icons one shows pain. */
function Icon(props: { icon: ShieldIcon; x: number; y: number }) {
  const at = () => `translate(${props.x - ICON_SIZE / 2} ${props.y - ICON_SIZE / 2})`;
  return (
    <>
      <Show when={isNumber(props.icon)}>
        <text x={props.x} y={props.y + 11} text-anchor="middle" class="shield-number">
          {props.icon}
        </text>
      </Show>
      <Show when={props.icon === "back"}>
        <g transform={`translate(${props.x} ${props.y}) scale(.95)`}>
          <path fill="var(--art-ink)" d="M-5 -20H5V-14L20 -9Q23 -2 18 6L11 20H-11L-18 6Q-23 -2 -20 -9L-5 -14Z" />
          <path d="M0 -12V19M-4 -6L-14 -3M4 -6L14 -3M-4 1Q-11 4 -12 9M4 1Q11 4 12 9" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" />
        </g>
      </Show>
      <Show when={bodyPaths[props.icon]}>
        {(b) => (
          <g transform={at()}>
            <svg width={ICON_SIZE} height={ICON_SIZE} viewBox={b().box}>
              <path fill="var(--art-ink)" d={b().d} />
            </svg>
          </g>
        )}
      </Show>
      <Show when={gameIcons[props.icon as GameIcon]}>
        {(d) => (
          <g transform={at()}>
            <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 512 512">
              <path fill="var(--art-ink)" d={d()} />
            </svg>
          </g>
        )}
      </Show>
    </>
  );
}

function EmblemArt(props: { emblem: Emblem; x: number; y: number; size: number; fill: string }) {
  return (
    <g transform={`translate(${props.x - props.size / 2} ${props.y - props.size / 2})`}>
      <svg width={props.size} height={props.size} viewBox="0 0 512 512">
        <path fill={props.fill} d={gameIcons[props.emblem]} />
      </svg>
    </g>
  );
}

let ids = 0;

/** The part of a day button that is picked, suggested or switched off. */
export type Button = { pressed: boolean; disabled: boolean; label: string; done: boolean };

/**
 * FB-090: one shield. `parts` with `painted` draws the open or finished shield; `emblem` alone (with `ahead`) draws a shape.
 * With `buttons`, each part is a button over the drawing. `small` leaves the parts' icons out (the shelf).
 */
export function Shield(props: {
  parts?: readonly Part[];
  painted?: readonly boolean[];
  emblem?: Emblem;
  rim?: boolean;
  /** A shield still ahead: only its shape and emblem. */
  ahead?: boolean;
  small?: boolean;
  /** The part to highlight as due. */
  due?: number;
  /** Names under the icons. */
  labels?: boolean;
  width: number;
  label: string;
  /** State of the button over part i. Present means the parts are buttons. */
  button?: (i: number) => Button;
  onPick?: (i: number) => void;
}) {
  const clip = `shield-clip-${++ids}`;
  const count = () => props.parts?.length ?? 4;
  const layout = () => LAYOUT[count()]!;
  const spots = () => SPOTS[count()]!;
  const all = () => !!props.painted?.every(Boolean);
  const fill = (i: number) =>
    props.ahead ? "var(--color-base-300)" : props.painted?.[i] ? COLORS[i]! : props.due === i ? "var(--gold-soft)" : "var(--color-base-100)";
  return (
    <div class="relative mx-auto" style={{ width: `${props.width}px` }}>
      <svg viewBox="-4 0 208 222" class="block w-full" role="img" aria-label={props.label}>
        <defs>
          <clipPath id={clip}>
            <path d={OUTLINE} />
          </clipPath>
        </defs>
        <g clip-path={`url(#${clip})`}>
          <For each={layout().boxes}>
            {(b, i) => <rect x={b[0]} y={b[1]} width={b[2]} height={b[3]} fill={fill(i())} data-part={i()} data-painted={props.painted?.[i()] ? "true" : "false"} />}
          </For>
          <Show when={props.parts && !props.small && !props.ahead}>
            <For each={props.parts}>
              {(p, i) => (
                <g opacity={props.painted?.[i()] || props.due === i() ? 1 : 0.35}>
                  <Icon icon={p.icon} x={spots()[i()]![0]} y={spots()[i()]![1] - (props.labels ? 8 : 0)} />
                  <Show when={props.labels && !isNumber(p.icon)}>
                    <text x={spots()[i()]![0]} y={spots()[i()]![1] + 26} text-anchor="middle" class="shield-name">
                      {p.label}
                    </text>
                  </Show>
                </g>
              )}
            </For>
          </Show>
          <Show when={!props.ahead}>
            <path d={layout().lines} stroke="var(--ink)" stroke-width="5" fill="none" />
          </Show>
        </g>
        <path
          d={OUTLINE}
          fill="none"
          stroke={props.ahead ? "var(--color-base-300)" : props.rim ? "var(--gold)" : "var(--ink)"}
          stroke-width={props.rim ? 10 : 7}
          stroke-linejoin="round"
        />
        <Show when={props.emblem}>
          {(emblem) => (
            <Show
              when={!props.ahead}
              fallback={<EmblemArt emblem={emblem()} x={100} y={104} size={100} fill="color-mix(in oklab, var(--color-base-content) 25%, transparent)" />}
            >
              <circle cx="100" cy={props.small ? 108 : 112} r={props.small ? 52 : 25} fill={all() ? "var(--gold)" : "var(--color-base-200)"} stroke="var(--ink)" stroke-width="5" />
              <EmblemArt emblem={emblem()} x={100} y={props.small ? 108 : 112} size={props.small ? 74 : 34} fill={all() ? "var(--art-ink)" : "color-mix(in oklab, var(--color-base-content) 45%, transparent)"} />
            </Show>
          )}
        </Show>
      </svg>
      <Show when={props.button}>
        <div role="group" aria-label="Muscle to train" class="absolute inset-0">
          <For each={props.parts}>
            {(_, i) => {
              const box = () => layout().boxes[i()]!;
              const b = () => props.button!(i());
              return (
                <button
                  type="button"
                  class={`shield-part absolute ${b().pressed ? "shield-part-on" : ""}`}
                  style={{ left: `${((box()[0] + 4) / 208) * 100}%`, top: `${(box()[1] / 222) * 100}%`, width: `${(box()[2] / 208) * 100}%`, height: `${(Math.min(box()[3], 214 - box()[1]) / 222) * 100}%` }}
                  aria-pressed={b().pressed ? "true" : "false"}
                  data-done={b().done ? "true" : "false"}
                  disabled={b().disabled}
                  onClick={() => props.onPick?.(i())}
                >
                  <span class="sr-only">
                    {b().label}
                    <Show when={b().done}> ✓ {copy.done}</Show>
                  </span>
                </button>
              );
            }}
          </For>
        </div>
      </Show>
    </div>
  );
}
