import { For, Match, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Avatar } from "../../app/Avatar";
import { crownOf, CROWNS } from "../../content/crowns";
import type { StopState } from "../../domain/onboarding/stops";
import { Castle, Tree } from "../quest/Scenery";
import * as copy from "./copy";

// FB-076: onboarding as a road from a far castle to its throne room. Pictures only; colors (day and night) are the
// .journey variables in styles.css. The questions stay in OnboardingScreen.
type Point = readonly [number, number];
type Me = { name: string | undefined; avatar: string | null | undefined };

function Way(props: { d: string }) {
  return (
    <>
      <path d={props.d} class="road-line" fill="none" stroke-width="46" />
      <path d={props.d} class="road-way" fill="none" stroke-width="38" />
    </>
  );
}

function Pine(props: { at: Point; scale: number }) {
  return (
    <g transform={`translate(${props.at[0]} ${props.at[1]}) scale(${props.scale})`} class="road-line" stroke-width="3">
      <path d="M0 0v12" stroke-width="5" />
      <path d="M-18 2L0 -22L18 2Z" class="journey-pine" />
      <path d="M-14 -13L0 -36L14 -13Z" class="journey-pine-top" />
    </g>
  );
}

/** What stands at a stop: the person's avatar, a gold flag once it is done, or a stone. */
function Marker(props: { state: StopState; me: Me }) {
  return (
    <div class="absolute bottom-[-14px] left-1/2 z-[1] flex w-16 -translate-x-1/2 justify-center" aria-hidden="true" data-stop={props.state}>
      <Switch>
        <Match when={props.state === "here"}>
          <span class="journey-hop">
            <Avatar name={props.me.name} avatar={props.me.avatar} size="medium" />
          </span>
        </Match>
        <Match when={props.state === "done"}>
          <svg class="journey-hop" width="48" height="60" viewBox="0 0 48 60" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
            <g class="road-line">
              <path d="M14 56V6" stroke-width="5" />
              <path d="M14 6H44L35 17L44 28H14Z" fill="#ffcf4d" />
            </g>
          </svg>
        </Match>
        <Match when={props.state === "ahead"}>
          <svg width="44" height="44" viewBox="0 0 44 44">
            <circle cx="22" cy="22" r="16" class="road-line road-stone" stroke-width="4" />
          </svg>
        </Match>
      </Switch>
    </div>
  );
}

/** The far castle, with the page title on the sky. */
export function FarCastle(props: { state: StopState; me: Me; children: JSX.Element }) {
  return (
    <div class="relative">
      <svg viewBox="0 0 390 400" class="block w-full" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
        <rect width="390" height="400" class="road-sky" />
        <g class="road-day">
          <circle cx="290" cy="190" r="86" fill="#ffe996" />
          <path d="M300 96Q293 88 303 85Q307 75 317 81Q328 77 330 86Q338 91 331 96Z" fill="#fff" opacity="0.85" />
        </g>
        <g class="road-night">
          <path d="M330 96a22 22 0 1 0 18 35a18 18 0 0 1 -18 -35Z" fill="#ffe996" />
          <For each={[[30, 190], [84, 214], [150, 176], [366, 60], [186, 208], [300, 70], [120, 236]] as Point[]}>{([x, y]) => <circle cx={x} cy={y} r="2" fill="#fff" />}</For>
        </g>
        <path d="M0 268Q90 200 190 256T390 218V400H0Z" class="road-hill-1" />
        <path d="M60 330Q180 196 330 262Q370 276 390 300V400H0V350Z" class="road-hill-2" />
        <Castle at={[214, 184]} scale={1.38} flag />
        <path d="M0 340Q130 290 250 330T390 316V400H0Z" class="road-hill-3" />
        <Way d="M251 268C251 310 128 284 128 336S195 372 195 430" />
        <Pine at={[56, 318]} scale={1.1} />
        <Pine at={[92, 334]} scale={0.8} />
        <Tree at={[330, 336]} scale={1.8} />
        <Tree at={[300, 362]} scale={1.35} />
      </svg>
      <div class="absolute inset-x-4 top-[max(1.5rem,env(safe-area-inset-top))]">{props.children}</div>
      <Marker state={props.state} me={props.me} />
    </div>
  );
}

const STRAIGHT = "M195 -10V140";
const BEND = "M195 -10C195 36 152 34 152 64S195 92 195 140";

function Forest() {
  return (
    <>
      <path d="M0 52Q100 26 200 50T390 40V130H0Z" class="journey-forest" />
      <Way d={BEND} />
      <For each={[[44, 96, 1.2], [82, 112, 0.9], [330, 88, 1.1], [296, 108, 0.8], [362, 112, 0.9]] as const}>{([x, y, s]) => <Pine at={[x, y]} scale={s} />}</For>
    </>
  );
}

function River() {
  return (
    <>
      <path d="M0 48Q100 30 200 46T390 38V130H0Z" class="journey-river road-line" stroke-width="3" />
      <path d="M36 70h34M56 84h26M300 62h36M280 80h24" stroke="#fff" stroke-width="4" opacity="0.8" />
      <path d="M0 104Q110 84 200 106T390 98V130H0Z" class="road-hill-3" />
      <Way d={STRAIGHT} />
      <path d="M180 48H210M180 62H210M180 76H210M180 90H210" stroke="#d9a877" stroke-width="3" />
      <g class="road-line">
        <path d="M166 34V104M224 34V104" stroke-width="6" />
        <For each={[[166, 34], [224, 34], [166, 104], [224, 104]] as Point[]}>{([x, y]) => <circle cx={x} cy={y} r="6" fill="#ffcf4d" stroke-width="3" />}</For>
      </g>
      <Tree at={[48, 102]} scale={1.6} />
      <Tree at={[338, 98]} scale={1.8} />
    </>
  );
}

function Wall() {
  return (
    <>
      <path d="M0 92H390V130H0Z" class="journey-yard" />
      <Way d={STRAIGHT} />
      <path d="M-4 92V40H14V52H34V40H54V52H74V40H94V92ZM296 92V40H316V52H336V40H356V52H376V40H394V92Z" class="road-line road-wall" stroke-width="3" />
      <path d="M10 72h22M52 80h22M312 78h22M352 68h22" stroke="#a89b94" stroke-width="3" opacity="0.6" />
    </>
  );
}

const PLACES = { forest: { from: "journey-on-meadow", View: Forest }, river: { from: "journey-on-forest", View: River }, wall: { from: "journey-on-meadow", View: Wall } };

/** The stretch of road before a stop. */
export function Stretch(props: { place: keyof typeof PLACES; state: StopState; me: Me }) {
  const place = PLACES[props.place];
  return (
    <div class={`relative -mt-px h-[130px] ${place.from}`}>
      <svg viewBox="0 0 390 130" preserveAspectRatio="xMidYMid slice" class="block h-full w-full" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">
        <place.View />
      </svg>
      <Marker state={props.state} me={props.me} />
    </div>
  );
}

/** The end of the road. The throne is empty: a crown is earned by training, never given here. */
export function ThroneRoom(props: { arrived: boolean; me: Me; children: JSX.Element }) {
  const royal = CROWNS.length;
  return (
    <div class="journey-hall">
      <div class="relative">
        <svg viewBox="0 0 390 390" class="block w-full" role="img" aria-label={copy.throne.alt} stroke-linejoin="round" stroke-linecap="round">
          <path d="M195 150L-60 -60H60ZM195 150L120 -80H270ZM195 150L330 -60H450ZM195 150L-80 90V210ZM195 150L470 90V210Z" class="journey-ray" />
          <g class="road-line" stroke-width="3">
            <path d="M14 -10H56V320H14ZM334 -10H376V320H334Z" class="road-wall" />
            <path d="M70 0H112V150L91 132L70 150ZM278 0H320V150L299 132L278 150Z" fill="#ff7d6b" />
            <path d="M91 50l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1ZM299 50l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" fill="#ffcf4d" stroke-width="2" />
            <path d="M-4 318H394V394H-4Z" class="journey-floor" />
            <path d="M96 300H294V322H96ZM74 322H316V346H74Z" class="road-wall" />
            <path d="M152 300H238L268 394H122Z" fill="#ff7d6b" />
            <path d="M136 290V130Q136 92 166 104Q180 78 195 78Q210 78 224 104Q254 92 254 130V290Z" fill="#ffcf4d" stroke-width="4" />
            <path d="M154 232V142Q195 98 236 142V232Z" fill="#ff7d6b" />
            <For each={[[195, 156], [174, 188], [216, 188]] as Point[]}>{([x, y]) => <circle cx={x} cy={y} r="5" fill="#ffcf4d" />}</For>
            <rect x="150" y="226" width="90" height="30" rx="10" fill="#ff9a8a" />
            <rect x="146" y="256" width="98" height="46" fill="#f0a93a" />
            <path d="M120 216H150V302H126V234H120Q112 225 120 216ZM270 216H240V302H264V234H270Q278 225 270 216Z" fill="#ffe08a" stroke-width="4" />
          </g>
        </svg>
        <img src={crownOf(royal)!.src} alt="" class="journey-crown" />
        <Show when={props.arrived}>
          <span class="journey-hop absolute bottom-2 left-1/2 -ml-8" data-arrived>
            <Avatar name={props.me.name} avatar={props.me.avatar} size="medium" />
          </span>
        </Show>
      </div>
      <div class="flex flex-col gap-4 px-4 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <p class="flex items-center justify-center gap-3 text-lg font-extrabold text-white">
          <img src={crownOf(1)!.src} alt="" class="w-13" />
          {copy.throne.firstCrown}
        </p>
        {props.children}
      </div>
    </div>
  );
}

/** Small drawings above the two optional answers in the last stop. */
export const BellArt = () => (
  <svg viewBox="-6 -6 60 52" class="h-14 justify-self-center" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
    <g class="road-line" stroke-width="3">
      <path d="M8 32V20a16 16 0 0 1 32 0V32L46 36H2Z" fill="#ffcf4d" />
      <path d="M19 39a5 5 0 0 0 10 0M24 4V-1" fill="none" />
    </g>
  </svg>
);
export const ChestArt = () => (
  <svg viewBox="-32 -30 64 56" class="h-14 justify-self-center" aria-hidden="true" stroke-linejoin="round">
    <g class="road-line" stroke-width="3">
      <path d="M-24 -4Q-24 -26 0 -26Q24 -26 24 -4Z" fill="#c9774a" />
      <rect x="-24" y="-4" width="48" height="26" rx="4" fill="#d98146" />
      <rect x="-6" y="-9" width="12" height="16" rx="3" fill="#ffd35c" />
    </g>
  </svg>
);
