import { createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Profile } from "../../data/types";
import { PATH_STEPS } from "../../domain/constants";
import { crownStage, newCrown } from "../../domain/quest/crown";
import { stepOnPath, type Win } from "../../domain/quest/quest";
import { weekProgress } from "../progress/copy";
import * as quest from "../quest/copy";
import { Crowning } from "../quest/Crowning";
import { placeOf, Road, ROAD_WIDTH } from "../quest/Road";
import { cheer } from "../timer/alerts";
import * as shieldCopy from "../shields/copy";
import type { Earned } from "../shields/data";
import { EarnedShield } from "../shields/EarnedShield";

const START_MS = 350;
const HOP_MS = 720;
const HOP_HEIGHT = 38;
const MAX_HOPS = 2;
const LANDED_MS = 450;
const TREAT_MS = 900;
const CROWN_MS = 2300;
const BITS = ["var(--gold)", "#ff7d6b", "var(--color-primary)", "var(--color-success)", "#fff"];

/** On the way to the next step, then the crown or else a finished shield on the whole screen, then everything else. */
type Stage = "hop" | "crown" | "shield" | "rest";

/**
 * FB-080: what every finished workout ends on. The avatar hops to its new step, lands with a sound and confetti, and
 * one true win shows big. A tap skips ahead. Reduced motion goes straight to the end, with the sound.
 */
export function FinishMoment(props: {
  profile: Profile;
  from: number;
  to: number;
  win: Win | null;
  doubled: boolean;
  /** A treat of their own waits on this step. */
  treat: boolean;
  /** FB-090: a shield finished by this workout. A crown in the same workout wins, and the shield is a row below. */
  shield: Earned | null;
  week: { count: number; target: number };
  next?: string;
  /** FB-106: opened again later, so it starts at the end, with no sound. */
  revisit?: boolean;
  /** What else is new: unlocks, a Together day, treats. */
  children?: JSX.Element;
  buttons: JSX.Element;
}) {
  const crown = () => newCrown(props.from, props.to);
  const shield = () => (crown() ? null : props.shield);
  /** Whether something takes the whole screen. */
  const big = () => !!crown() || !!shield();
  const at = () => stepOnPath(props.to);
  const [stage, setStage] = createSignal<Stage>("hop");
  const [landed, setLanded] = createSignal(false);
  let scene: HTMLDivElement | undefined;
  let box: HTMLDivElement | undefined;
  let skip = () => {};

  onSettled(() => {
    let gone = false;
    const running: Animation[] = [];
    const land = () => {
      setLanded(true);
      cheer(!big() && props.treat ? "treat" : "step");
    };
    const finish = () => {
      if (gone) return;
      gone = true;
      running.forEach((a) => a.cancel());
      setLanded(true);
      setStage("rest");
    };
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const me = scene?.querySelector<HTMLElement>(".road-me");
    const still = !me?.animate || globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    async function play(avatar: HTMLElement) {
      // One hop per step, so a double step is two. A new road starts at its beginning. Many at once (workouts that came
      // in from another phone) only show the last one.
      const steps = Array.from({ length: props.to - props.from }, (_, i) => stepOnPath(props.from + i + 1));
      if (steps.length > MAX_HOPS) steps.splice(0, steps.length - 1);
      const unit = scene!.clientWidth / ROAD_WIDTH;
      const end = placeOf(at());
      const shift = (step: number, up = 0) => {
        const [x, y] = placeOf(step);
        return `translate(-50%, -100%) translate(${(x - end[0]) * unit}px, ${(y - end[1]) * unit - up}px)`;
      };
      const move = (frames: Keyframe[], duration: number) => {
        const a = avatar.animate(frames, { duration, fill: "both", easing: "linear" });
        running.push(a);
        return a.finished.catch(() => {});
      };
      const before = (step: number) => step - 1; // step 1 of a road comes from its start
      void move([{ transform: shift(before(steps[0]!)) }, { transform: shift(before(steps[0]!)) }], 1);
      await wait(START_MS);
      for (const step of steps) {
        if (gone) return;
        cheer("hop");
        const [a, b] = [placeOf(before(step)), placeOf(step)];
        const frames = Array.from({ length: 13 }, (_, i) => {
          const k = i / 12;
          const e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
          const [x, y] = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
          return { transform: `translate(-50%, -100%) translate(${(x - end[0]) * unit}px, ${(y - end[1]) * unit - Math.sin(Math.PI * k) * HOP_HEIGHT}px)` };
        });
        await move(frames, HOP_MS);
      }
      if (gone) return;
      land();
      burst(scene!, end[0] * unit, end[1] * unit, props.treat ? 22 : 12, props.treat ? 120 : 75);
      await wait(props.treat ? TREAT_MS : LANDED_MS);
      if (gone) return;
      if (big()) {
        setStage(crown() ? "crown" : "shield");
        await wait(700);
        if (gone) return;
        cheer("crown");
        if (box) burst(box, box.clientWidth / 2, box.clientHeight * 0.45, 34, 210);
        await wait(CROWN_MS - 700);
      }
      finish();
    }

    if (props.revisit) finish();
    else if (still) {
      cheer(big() ? "crown" : props.treat ? "treat" : "step");
      finish();
    } else {
      skip = finish;
      void play(me!);
    }
    return () => {
      gone = true;
      running.forEach((a) => a.cancel());
    };
  });

  return (
    <div ref={box} class={`finish-moment ${stage() === "crown" || stage() === "shield" ? "finish-crown" : ""}`} data-stage={stage()} onClick={() => stage() !== "rest" && skip()}>
      <Show
        when={big() && stage() !== "hop"}
        fallback={
          <div ref={scene} class="finish-scene">
            <Road profile={props.profile} steps={props.to} at={at()} wide arriving={!landed()} crown={landed() && !crown() ? undefined : crownStage(props.from)} />
          </div>
        }
      >
        <div class="finish-sky">
          <Show when={crown()} fallback={<Show when={shield()}>{(e) => <EarnedShield shield={e()} width={220} />}</Show>}>
            <Crowning profile={props.profile} stage={untrack(crown)!} />
          </Show>
          <Show when={stage() === "crown"}>
            <p class="font-display text-4xl">{quest.newCrown}</p>
          </Show>
          <Show when={stage() === "shield"}>
            <p class="font-display text-4xl">{shieldCopy.yours(shield()!.n)}</p>
          </Show>
        </div>
      </Show>
      <Show when={stage() === "rest"}>
        <div class="finish-panel">
          <h2 class="text-2xl font-bold">{crown() ? quest.newCrown : shield() ? shieldCopy.yours(shield()!.n) : null} {at() === PATH_STEPS ? quest.pathDone : quest.momentTitle(at())}</h2>
          <Show when={props.win && quest.win(props.win)}>
            {(w) => (
              <div class="finish-win">
                <p class="font-bold">{w().about}</p>
                <p class="font-display text-5xl leading-tight">{w().big}</p>
                <Show when={w().note}>
                  <p class="font-bold">{w().note}</p>
                </Show>
              </div>
            )}
          </Show>
          <Show when={props.doubled}>
            <p class="font-bold">{quest.welcomeBack}</p>
          </Show>
          <Show when={props.week.count > 0}>
            <div class="flex flex-wrap items-center justify-center gap-2 font-bold">
              <For each={Array.from({ length: props.week.target }, (_, i) => i + 1)}>
                {(n) => <span class={`finish-dot ${n <= props.week.count ? "finish-dot-on" : ""} ${n === props.week.count ? "finish-dot-new" : ""}`} aria-hidden="true" />}
              </For>
              <span class="ml-1">{weekProgress(props.week.count, props.week.target)}</span>
            </div>
          </Show>
          {props.children}
          <Show when={props.next}>
            <p class="font-bold">{props.next}</p>
          </Show>
          <div class="mt-auto flex w-full flex-col gap-1 pt-2">{props.buttons}</div>
        </div>
      </Show>
    </div>
  );
}

/** Confetti up and out from one point. The pieces remove themselves. */
function burst(host: HTMLElement, x: number, y: number, count: number, reach: number): void {
  for (let i = 0; i < count; i++) {
    const bit = document.createElement("i");
    bit.className = "finish-bit";
    bit.style.cssText = `left:${x}px;top:${y}px;background:${BITS[i % BITS.length]};border-radius:${i % 2 ? "50%" : "3px"}`;
    host.append(bit);
    const angle = Math.PI * (1 + (i + 0.5) / count);
    const far = reach * (0.55 + Math.random() * 0.6);
    const [dx, dy] = [Math.cos(angle) * far, Math.sin(angle) * far];
    bit.animate(
      [
        { transform: "none" },
        { transform: `translate(${dx}px, ${dy}px) rotate(200deg)`, offset: 0.45, easing: "ease-in" },
        { transform: `translate(${dx * 1.3}px, ${dy + reach * 1.5}px) rotate(420deg)`, opacity: 0 },
      ],
      { duration: 1300, easing: "cubic-bezier(0.1, 0.8, 0.4, 1)" },
    ).onfinish = () => bit.remove();
  }
}
