import { Show } from "solid-js";
import { DANGER_SIGNS } from "../../domain/safety/safety";
import { notMedicalAdvice, quickCheck as checkCopy, screening } from "./copy";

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

/**
 * The safety check before every session, at the top of the Today page. The page owns the answers, so each tap
 * changes the workout below right away. The first time it also asks about existing back and knee problems.
 */
export function PreSessionCheck(props: { firstTime: boolean; answers: CheckAnswers; onChange: (patch: Partial<CheckAnswers>) => void }) {
  const toggleDanger = (id: string, on: boolean) =>
    props.onChange({ danger: on ? [...props.answers.danger, id] : props.answers.danger.filter((d) => d !== id) });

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
            <Chip label={screening.back} checked={props.answers.oldBack} onChange={(oldBack) => props.onChange({ oldBack })} />
            <Chip label={screening.knee} checked={props.answers.oldKnee} onChange={(oldKnee) => props.onChange({ oldKnee })} />
          </div>
        </div>
      </Show>

      <div>
        <p class="font-semibold">{checkCopy.signs}</p>
        <div class="mt-2 flex flex-wrap gap-2">
          {DANGER_SIGNS.map((d) => (
            <Chip label={d.label} checked={props.answers.danger.includes(d.id)} onChange={(v) => toggleDanger(d.id, v)} />
          ))}
        </div>
      </div>

      <div>
        <p class="font-semibold">{checkCopy.feel}</p>
        <div class="mt-2 flex flex-wrap gap-2">
          <Chip label={checkCopy.knee} checked={props.answers.knee} onChange={(knee) => props.onChange({ knee })} />
          <Chip label={checkCopy.back} checked={props.answers.back} onChange={(back) => props.onChange({ back })} />
          <Chip label={checkCopy.hand} checked={props.answers.hand} onChange={(hand) => props.onChange({ hand })} />
          <Chip label={checkCopy.low} checked={props.answers.lowEnergy} onChange={(lowEnergy) => props.onChange({ lowEnergy })} />
        </div>
      </div>
    </div>
  );
}
