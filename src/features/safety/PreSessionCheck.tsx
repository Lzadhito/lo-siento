import { createSignal, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { DANGER_SIGNS, hasDangerSign, type KneeCheck } from "../../domain/safety/safety";
import { savePain } from "../session/actions";
import { notMedicalAdvice } from "./copy";

export type CheckResult = { danger: boolean; knee: KneeCheck; back: boolean; lowEnergy: boolean };

const Toggle = (p: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <label class="label flex w-full cursor-pointer justify-between py-3">
    <span>{p.label}</span>
    <input type="checkbox" class="toggle" checked={p.checked} onChange={(e) => p.onChange(e.currentTarget.checked)} />
  </label>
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
}) {
  const [danger, setDanger] = createSignal<string[]>([]);
  const [score, setScore] = createSignal(0);
  const [sharp, setSharp] = createSignal(false);
  const [swelling, setSwelling] = createSignal(false);
  const [unstable, setUnstable] = createSignal(false);
  const [back, setBack] = createSignal(false);
  const [low, setLow] = createSignal(false);
  const [oldBack, setOldBack] = createSignal(false);
  const [oldKnee, setOldKnee] = createSignal(false);
  const [busy, setBusy] = createSignal(false);

  async function go() {
    setBusy(true);
    try {
      if (props.firstTime) {
        // Screening answers are saved with no session. A knee row counts toward knee mode.
        await savePain(props.profile, null, "screening", {});
        if (oldBack()) await savePain(props.profile, null, "back", { score: 3 });
        if (oldKnee()) await savePain(props.profile, null, "knee", { score: 2 });
      }
      await props.onDone({
        danger: hasDangerSign(danger()),
        knee: { score: score(), sharp: sharp(), swelling: swelling(), unstable: unstable() },
        back: back(),
        lowEnergy: low(),
      });
    } finally {
      setBusy(false);
    }
  }

  props.bind?.(go);

  const toggleDanger = (id: string, on: boolean) => setDanger(on ? [...danger(), id] : danger().filter((d) => d !== id));

  return (
    <div class="flex flex-col gap-4">
      <h2 class="text-xl font-bold">{props.firstTime ? "Quick check first" : "Quick check"}</h2>
      <Show when={props.firstTime}>
        <p class="text-sm opacity-70">{notMedicalAdvice}</p>
        <div class="rounded-box border border-base-300 p-2">
          <p class="px-1 pt-1 font-semibold">Anything we should know about?</p>
          <Toggle label="Back problems or pain" checked={oldBack()} onChange={setOldBack} />
          <Toggle label="Knee problems or pain" checked={oldKnee()} onChange={setOldKnee} />
        </div>
      </Show>

      <div class="rounded-box border border-base-300 p-2">
        <p class="px-1 pt-1 font-semibold">Today, do you have any of these?</p>
        {DANGER_SIGNS.map((d) => (
          <Toggle label={d.label} checked={danger().includes(d.id)} onChange={(v) => toggleDanger(d.id, v)} />
        ))}
      </div>

      <div class="rounded-box border border-base-300 p-3">
        <p class="font-semibold">Knee pain right now (0 = none, 10 = worst)</p>
        <div class="mt-2 grid grid-cols-6 gap-2" role="group" aria-label="Knee pain">
          {Array.from({ length: 11 }, (_, n) => (
            <button type="button" class={`btn ${score() === n ? "btn-primary" : "btn-outline"}`} aria-pressed={String(score() === n) as "true" | "false"} onClick={() => setScore(n)}>
              {n}
            </button>
          ))}
        </div>
        <Show when={score() > 0}>
          <Toggle label="Sharp" checked={sharp()} onChange={setSharp} />
          <Toggle label="Swollen" checked={swelling()} onChange={setSwelling} />
          <Toggle label="Feels unstable or locks" checked={unstable()} onChange={setUnstable} />
        </Show>
      </div>

      <div class="rounded-box border border-base-300 p-2">
        <Toggle label="My back hurts today" checked={back()} onChange={setBack} />
        <Show when={back()}>
          <p class="px-1 pb-2 text-sm opacity-70">Go easy. If a move hurts your back, skip it.</p>
        </Show>
        <Toggle label="Low energy or poor sleep" checked={low()} onChange={setLow} />
      </div>

      <Show when={!props.bind}>
        <button type="button" class="btn btn-primary btn-lg w-full" disabled={busy()} onClick={() => void go()}>
          Continue
        </button>
      </Show>
    </div>
  );
}
