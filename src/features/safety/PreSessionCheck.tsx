import { createSignal, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Profile } from "../../data/types";
import { DANGER_SIGNS, hasDangerSign, type HandStatus, type KneeCheck } from "../../domain/safety/safety";
import { saveScreening } from "../session/actions";
import { notMedicalAdvice, quickCheck as checkCopy, screening } from "./copy";

export type CheckResult = { danger: boolean; knee: KneeCheck; back: boolean; lowEnergy: boolean; hand: HandStatus };

/** A tap-to-pick chip (daisyUI checkbox button). The label is read from aria-label, so tests and screen readers find it. */
const Chip = (p: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <input type="checkbox" class="btn btn-sm rounded-full" aria-label={p.label} checked={p.checked} onChange={(e) => p.onChange(e.currentTarget.checked)} />
);

/**
 * The safety check before every session, shown on the Today page. The first time it also asks about existing
 * back and knee problems. With `bind`, the page's own Start button submits it and the Continue button is hidden.
 */
export function PreSessionCheck(props: {
  firstTime: boolean;
  profile: Profile;
  onDone: (r: CheckResult) => void | Promise<void>;
  bind?: (submit: () => Promise<void>) => void;
  /** Optional extras shown at the bottom of the same card (Everyday strength). */
  children?: JSX.Element;
}) {
  const [danger, setDanger] = createSignal<string[]>([]);
  const [score, setScore] = createSignal(0);
  const [sharp, setSharp] = createSignal(false);
  const [swelling, setSwelling] = createSignal(false);
  const [unstable, setUnstable] = createSignal(false);
  const [back, setBack] = createSignal(false);
  const [low, setLow] = createSignal(false);
  /** A hurt hand: the chip opens the side picker; "none" until a side is picked. */
  const [handOn, setHandOn] = createSignal(false);
  const [side, setSide] = createSignal<Exclude<HandStatus, "none"> | null>(null);
  const [oldBack, setOldBack] = createSignal(false);
  const [oldKnee, setOldKnee] = createSignal(false);
  const [busy, setBusy] = createSignal(false);

  async function go() {
    setBusy(true);
    try {
      if (props.firstTime) {
        // Screening answers are saved with no session. A knee row counts toward knee mode.
        await saveScreening(props.profile, { back: oldBack(), knee: oldKnee() });
      }
      await props.onDone({
        danger: hasDangerSign(danger()),
        knee: { score: score(), sharp: sharp(), swelling: swelling(), unstable: unstable() },
        back: back(),
        lowEnergy: low(),
        // The chip alone (no side picked yet) still rests both hands: the safe reading.
        hand: handOn() ? (side() ?? "both") : "none",
      });
    } finally {
      setBusy(false);
    }
  }

  props.bind?.(go);

  const toggleDanger = (id: string, on: boolean) => setDanger(on ? [...danger(), id] : danger().filter((d) => d !== id));

  const [knee, setKnee] = createSignal(false);
  /** Off resets the knee answers, so "no knee pain" is always score 0 (a pain-free session for knee mode). */
  const kneeHurts = (on: boolean) => {
    setKnee(on);
    if (!on) [setSharp, setSwelling, setUnstable].forEach((f) => f(false));
    setScore(on ? Math.max(score(), 1) : 0);
  };

  return (
    <div class="card bg-base-200 flex flex-col gap-4 p-4" aria-label="Quick check">
      <div>
        <h2 class="text-xl font-bold">{props.firstTime ? "Quick check first" : "Quick check"}</h2>
        <p class="text-sm opacity-70">{checkCopy.intro}</p>
      </div>
      <Show when={props.firstTime}>
        <p class="text-sm opacity-70">{notMedicalAdvice}</p>
        <div>
          <p class="font-semibold">{screening.question}</p>
          <div class="mt-2 flex flex-wrap gap-2">
            <Chip label={screening.back} checked={oldBack()} onChange={setOldBack} />
            <Chip label={screening.knee} checked={oldKnee()} onChange={setOldKnee} />
          </div>
        </div>
      </Show>

      <div>
        <p class="font-semibold">{checkCopy.signs}</p>
        <div class="mt-2 flex flex-wrap gap-2">
          {DANGER_SIGNS.map((d) => (
            <Chip label={d.label} checked={danger().includes(d.id)} onChange={(v) => toggleDanger(d.id, v)} />
          ))}
        </div>
      </div>

      <div>
        <p class="font-semibold">{checkCopy.feel}</p>
        <div class="mt-2 flex flex-wrap gap-2">
          <Chip label={checkCopy.knee} checked={knee()} onChange={kneeHurts} />
          <Chip label={checkCopy.back} checked={back()} onChange={setBack} />
          <Chip
            label={checkCopy.hand}
            checked={handOn()}
            onChange={(v) => {
              setHandOn(v);
              if (!v) setSide(null);
            }}
          />
          <Chip label={checkCopy.low} checked={low()} onChange={setLow} />
        </div>
        <Show when={back()}>
          <p class="mt-2 text-sm opacity-70">{checkCopy.backNote}</p>
        </Show>
      </div>

      <Show when={knee()}>
        <div class="rounded-box bg-base-100 p-3">
          <p class="font-semibold">{checkCopy.kneeScore}</p>
          <div class="join mt-2 flex w-full" role="group" aria-label="Knee pain">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                type="button"
                class={`btn join-item btn-sm flex-1 px-0 ${score() === n ? "btn-primary" : ""}`}
                aria-pressed={String(score() === n) as "true" | "false"}
                onClick={() => setScore(n)}
              >
                {n}
              </button>
            ))}
          </div>
          <p class="mt-3 text-sm font-medium">{checkCopy.kneeHow}</p>
          <div class="mt-2 flex flex-wrap gap-2">
            <Chip label="Sharp" checked={sharp()} onChange={setSharp} />
            <Chip label="Swollen" checked={swelling()} onChange={setSwelling} />
            <Chip label="Feels unstable or locks" checked={unstable()} onChange={setUnstable} />
          </div>
        </div>
      </Show>

      <Show when={handOn()}>
        <div class="rounded-box bg-base-100 p-3">
          <p class="font-semibold">{checkCopy.handWhich}</p>
          <div class="join mt-2 flex w-full" role="group" aria-label="Which hand">
            {(["left", "right", "both"] as const).map((h) => (
              <button
                type="button"
                class={`btn join-item flex-1 ${side() === h ? "btn-primary" : ""}`}
                aria-pressed={String(side() === h) as "true" | "false"}
                onClick={() => setSide(h)}
              >
                {checkCopy.handSides[h]}
              </button>
            ))}
          </div>
          <p class="mt-2 text-sm opacity-70">{checkCopy.handNote}</p>
        </div>
      </Show>

      {props.children}

      <Show when={!props.bind}>
        <button type="button" class="btn btn-primary btn-lg w-full" disabled={busy()} onClick={() => void go()}>
          Continue
        </button>
      </Show>
    </div>
  );
}
