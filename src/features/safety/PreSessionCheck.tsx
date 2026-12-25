import { createSignal, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { DANGER_SIGNS } from "../../domain/safety/safety";
import { CheckIcon, type CheckIconId } from "./CheckIcon";
import { CheckLegend } from "./CheckLegend";
import { BODY_CHECKS, legend, notMedicalAdvice, quickCheck as checkCopy, screening } from "./copy";

/** What is tapped in the quick check. Every answer is one tap: no follow-up questions (FB-029). */
export type CheckAnswers = {
  danger: string[];
  knee: boolean;
  back: boolean;
  hand: boolean;
  lowEnergy: boolean;
  /** First-time screening: existing back or knee problems. */
  oldBack: boolean;
  oldKnee: boolean;
};

export const allGood: CheckAnswers = { danger: [], knee: false, back: false, hand: false, lowEnergy: false, oldBack: false, oldKnee: false };

/** A tap-to-pick chip (daisyUI checkbox button). The label is read from aria-label, so tests and screen readers find it. */
const Chip = (p: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <input type="checkbox" class="btn btn-sm rounded-full" aria-label={p.label} checked={p.checked} onChange={(e) => p.onChange(e.currentTarget.checked)} />
);

/** A tap-to-pick icon: a checkbox that looks like a square button. The name is read out, and shown once picked. */
const IconPick = (p: { icon: CheckIconId; label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <label class={`btn btn-lg btn-square ${p.checked ? "btn-primary" : ""}`}>
    <input type="checkbox" class="sr-only" aria-label={p.label} checked={p.checked} onChange={(e) => p.onChange(e.currentTarget.checked)} />
    <CheckIcon id={p.icon} />
  </label>
);

const IconRow = (p: { label: string; children: JSX.Element }) => (
  <div role="group" aria-label={p.label}>
    <p class="font-semibold">{p.label}</p>
    <div class="mt-2 flex flex-wrap gap-2">{p.children}</div>
  </div>
);

/**
 * The safety check before every session, at the top of the Today page. The page owns the answers, so each tap
 * changes the workout below right away. Answers are icons that wrap; the "?" explains them, and the line under the title names what is
 * picked. The first time it also asks about existing back and knee problems.
 */
export function PreSessionCheck(props: { firstTime: boolean; answers: CheckAnswers; onChange: (patch: Partial<CheckAnswers>) => void }) {
  const toggleDanger = (id: string, on: boolean) =>
    props.onChange({ danger: on ? [...props.answers.danger, id] : props.answers.danger.filter((d) => d !== id) });

  const [explaining, setExplaining] = createSignal(false);
  let help: HTMLButtonElement | undefined;
  const closeLegend = () => {
    setExplaining(false);
    help?.focus();
  };
  const picked = () => [
    ...DANGER_SIGNS.filter((d) => props.answers.danger.includes(d.id)).map((d) => d.label),
    ...BODY_CHECKS.filter((b) => props.answers[b.key]).map((b) => b.label),
  ];

  return (
    <div class="card bg-base-200 flex flex-col gap-4 p-4" aria-label="Quick check">
      <div>
        <div class="flex items-center gap-2">
          <h2 class="text-xl font-bold">{props.firstTime ? "Quick check first" : "Quick check"}</h2>
          <button ref={help} type="button" class="btn btn-ghost btn-square text-xl" aria-label={legend.open} aria-haspopup="dialog" onClick={() => setExplaining(true)}>
            ?
          </button>
        </div>
        <p class="mt-2 text-sm" data-testid="check-picked">
          {picked().length > 0 ? checkCopy.picked(picked()) : checkCopy.intro}
        </p>
      </div>
      <Show when={props.firstTime}>
        <p class="text-sm opacity-70">{notMedicalAdvice}</p>
        <div>
          <p class="font-semibold">{screening.question}</p>
          <div class="mt-2 flex flex-wrap gap-2">
            <Chip label={screening.back} checked={props.answers.oldBack} onChange={(oldBack) => props.onChange({ oldBack })} />
            <Chip label={screening.knee} checked={props.answers.oldKnee} onChange={(oldKnee) => props.onChange({ oldKnee })} />
          </div>
        </div>
      </Show>

      <IconRow label={checkCopy.signs}>
        {DANGER_SIGNS.map((d) => (
          <IconPick icon={d.id} label={d.label} checked={props.answers.danger.includes(d.id)} onChange={(v) => toggleDanger(d.id, v)} />
        ))}
      </IconRow>
      <IconRow label={checkCopy.feel}>
        {BODY_CHECKS.map((b) => (
          <IconPick icon={b.icon} label={b.label} checked={props.answers[b.key]} onChange={(v) => props.onChange({ [b.key]: v })} />
        ))}
      </IconRow>
      <Show when={explaining()}>
        <CheckLegend onClose={closeLegend} />
      </Show>
    </div>
  );
}
