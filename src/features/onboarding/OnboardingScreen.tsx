import { createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { nextStep, prevStep, progressOf, resumeStep, stepErrors, STEPS, type Answers, type StepId } from "../../domain/onboarding/steps";
import { recommendLevel } from "../../domain/profile/level";
import { DAY_NAMES, toggleDay } from "../../domain/week/plan";
import { supabase } from "../../data/supabase";
import { signIn } from "../../data/syncRunner";
import { formatHour, REMIND_HOURS } from "../notify/push";
import { LevelPicker } from "../profile/LevelPicker";
import { notMedicalAdvice, screening } from "../safety/copy";
import * as copy from "./copy";
import { checkAnswers, finishOnboarding } from "./finish";
import { readDraft, saveDraft } from "./storage";

const DEFAULT_HOUR = 18;

const numOrUndefined = (s: string) => (s.trim() === "" ? undefined : Number(s));
const text = (n: number | undefined) => (n === undefined || Number.isNaN(n) ? "" : String(n));

/** First run, one question per screen (change onboarding-flow). The step lives in state, not the URL. */
export function OnboardingScreen(props: { onDone?: () => void }) {
  const draft = readDraft();
  const [step, setStep] = createSignal<StepId>(resumeStep(draft));
  const [answers, setAnswers] = createSignal<Answers>(draft?.answers ?? {});
  const [errors, setErrors] = createSignal<Record<string, string>>({});
  const [busy, setBusy] = createSignal(false);
  // Numbers are typed as text; keep what was typed so "19x" isn't wiped while fixing it.
  const [typed, setTyped] = createSignal<Record<string, string>>({
    birth_year: text(draft?.answers.birth_year),
    height_cm: text(draft?.answers.height_cm),
    weight_kg: text(draft?.answers.weight_kg),
  });

  const a = () => answers();
  const set = (patch: Partial<Answers>) => setAnswers({ ...answers(), ...patch });
  const setNumber = (key: "birth_year" | "height_cm" | "weight_kg", value: string) => {
    setTyped({ ...typed(), [key]: value });
    set({ [key]: numOrUndefined(value) });
  };
  const recommended = () => (a().sex ? recommendLevel(a().sex!) : "");
  // The recommended level counts as picked until the person picks another.
  const withLevel = (x: Answers): Answers => (x.level || !x.sex ? x : { ...x, level: recommendLevel(x.sex) });

  function go(to: StepId, current: Answers) {
    setErrors({});
    setStep(to);
    saveDraft({ step: to, answers: current });
    document.documentElement.scrollTop = 0;
  }

  function next() {
    const current = withLevel(answers());
    const result = checkAnswers(current);
    const found = result.success ? {} : stepErrors(step(), result.error.issues);
    if (Object.keys(found).length > 0) return setErrors(found);
    setAnswers(current);
    go(nextStep(step()), current);
  }

  function skip() {
    const current = { ...answers(), ...(step() === "treat" ? { treat: undefined } : { remind_hour: null }) };
    setAnswers(current);
    go(nextStep(step()), current);
  }

  async function finish() {
    setBusy(true);
    try {
      await finishOnboarding(withLevel(answers()));
      props.onDone?.();
    } finally {
      setBusy(false);
    }
  }

  const progress = () => progressOf(step());
  const is = (id: StepId) => step() === id;
  const err = (key: string) => (
    <Show when={errors()[key]}>
      <p class="label text-error whitespace-normal" role="alert">
        {errors()[key]}
      </p>
    </Show>
  );

  return (
    <section class="flex min-h-dvh flex-col gap-4 p-4" aria-label="Onboarding">
      <Show when={!is("welcome")}>
        <div class="flex items-center gap-3">
          <button type="button" class="btn btn-ghost btn-sm px-2" onClick={() => go(prevStep(step()), answers())}>
            {copy.back}
          </button>
          <progress class="progress progress-primary w-full" value={progress().at} max={progress().of} aria-label={`Step ${progress().at} of ${progress().of}`} />
        </div>
      </Show>

      <div class="flex flex-1 flex-col gap-3">
        <Show when={is("welcome")}>
          <div class="flex flex-1 flex-col justify-center gap-3">
            <h1 class="text-3xl font-bold">{copy.welcome.title}</h1>
            <p class="text-lg">{copy.welcome.promise}</p>
            <p class="opacity-70">{copy.welcome.time}</p>
          </div>
        </Show>

        <Show when={is("name")}>
          <Title text={copy.name.title} why={copy.name.why} />
          <fieldset class="fieldset">
            <label class="fieldset-legend" for="display_name">
              Name
            </label>
            <input id="display_name" class="input input-lg w-full" autocomplete="given-name" value={a().display_name ?? ""} onInput={(e) => set({ display_name: e.currentTarget.value })} />
            {err("display_name")}
          </fieldset>
        </Show>

        <Show when={is("sex")}>
          <Title text={copy.sex.title} why={copy.sex.why} />
          <div class="grid grid-cols-2 gap-2" role="group" aria-label="Sex">
            <Choice label="Male" on={a().sex === "M"} onClick={() => set({ sex: "M", level: undefined })} />
            <Choice label="Female" on={a().sex === "F"} onClick={() => set({ sex: "F", level: undefined })} />
          </div>
          {err("sex")}
          <Show when={a().sex === "F"}>
            <label class="label cursor-pointer justify-between gap-3 whitespace-normal py-3 text-base-content">
              <span>Pregnant or breastfeeding</span>
              <input type="checkbox" class="toggle shrink-0" checked={a().pregnant ?? false} onChange={(e) => set({ pregnant: e.currentTarget.checked })} />
            </label>
          </Show>
        </Show>

        <Show when={is("birth_year")}>
          <Title text={copy.birthYear.title} why={copy.birthYear.why} />
          <fieldset class="fieldset">
            <label class="fieldset-legend" for="birth_year">
              Birth year
            </label>
            <input id="birth_year" class="input input-lg w-full" inputmode="numeric" placeholder="e.g. 1992" value={typed().birth_year} onInput={(e) => setNumber("birth_year", e.currentTarget.value)} />
            {err("birth_year")}
          </fieldset>
        </Show>

        <Show when={is("body")}>
          <Title text={copy.body.title} why={copy.body.why} />
          <fieldset class="fieldset">
            <label class="fieldset-legend" for="height_cm">
              Height (cm)
            </label>
            <input id="height_cm" class="input input-lg w-full" inputmode="decimal" value={typed().height_cm} onInput={(e) => setNumber("height_cm", e.currentTarget.value)} />
            {err("height_cm")}
          </fieldset>
          <fieldset class="fieldset">
            <label class="fieldset-legend" for="weight_kg">
              Weight (kg)
            </label>
            <input id="weight_kg" class="input input-lg w-full" inputmode="decimal" value={typed().weight_kg} onInput={(e) => setNumber("weight_kg", e.currentTarget.value)} />
            {err("weight_kg")}
          </fieldset>
        </Show>

        <Show when={is("check")}>
          <Title text={copy.check.title} why={copy.check.why} />
          <div class="rounded-box border border-base-300 p-2">
            <p class="px-1 pt-1 font-semibold">{screening.question}</p>
            <Toggle label={screening.back} checked={a().old_back ?? false} onChange={(v) => set({ old_back: v })} />
            <Toggle label={screening.knee} checked={a().old_knee ?? false} onChange={(v) => set({ old_knee: v })} />
          </div>
          <p class="text-sm opacity-70">{notMedicalAdvice}</p>
        </Show>

        <Show when={is("week")}>
          <Title text={copy.week.title} why={copy.week.why} />
          <div class="grid grid-cols-7 gap-1" role="group" aria-label="Days">
            <For each={DAY_NAMES}>
              {(name, i) => {
                const on = () => (a().days ?? []).includes(i());
                return (
                  <button
                    type="button"
                    class={`btn btn-lg px-0 text-sm ${on() ? "btn-primary" : "btn-outline"}`}
                    aria-pressed={String(on()) as "true" | "false"}
                    onClick={() => set({ days: toggleDay(a().days ?? [], i()) })}
                  >
                    {name}
                  </button>
                );
              }}
            </For>
          </div>
          <p class="text-sm opacity-70" role="status">
            {copy.week.count((a().days ?? []).length)}
          </p>
          {err("days")}
        </Show>

        <Show when={is("level")}>
          <Title text={copy.level.title} />
          <LevelPicker picked={a().level ?? recommended()} recommended={recommended()} onPick={(id) => set({ level: id })} />
          {err("level")}
        </Show>

        <Show when={is("reminders")}>
          <Title text={copy.reminders.title} why={copy.reminders.why} />
          <Toggle
            label={copy.reminders.toggle}
            checked={a().remind_hour != null}
            onChange={(v) => set({ remind_hour: v ? DEFAULT_HOUR : null })}
          />
          <Show when={a().remind_hour != null}>
            <label class="floating-label">
              <span>Reminder time</span>
              <select class="select select-lg w-full" aria-label="Reminder time" value={a().remind_hour!} onChange={(e) => set({ remind_hour: Number(e.currentTarget.value) })}>
                <For each={REMIND_HOURS}>{(h) => <option value={h}>{formatHour(h)}</option>}</For>
              </select>
            </label>
            <p class="text-sm opacity-70">{copy.reminders.needsAccount}</p>
          </Show>
        </Show>

        <Show when={is("treat")}>
          <Title text={copy.treat.title} why={copy.treat.why} />
          <input
            class="input input-lg w-full"
            aria-label={copy.treat.label}
            placeholder={copy.treat.placeholder}
            maxlength={80}
            value={a().treat ?? ""}
            onInput={(e) => set({ treat: e.currentTarget.value })}
          />
        </Show>

        <Show when={is("done")}>
          <div class="flex flex-1 flex-col justify-center gap-3">
            <h1 class="text-3xl font-bold">{copy.done.title(a().display_name?.trim() ?? "")}</h1>
            <p class="text-lg">{copy.done.body}</p>
          </div>
        </Show>
      </div>

      <div class="sticky bottom-0 flex flex-col gap-2 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Show when={is("welcome")}>
          <button type="button" class="btn btn-primary btn-lg w-full" onClick={next}>
            {copy.welcome.start}
          </button>
          <Show when={supabase}>
            <button type="button" class="btn btn-ghost w-full" onClick={() => void signIn()}>
              {copy.welcome.signIn}
            </button>
          </Show>
        </Show>
        <Show when={!is("welcome") && !is("done")}>
          <button type="button" class="btn btn-primary btn-lg w-full" onClick={next}>
            {copy.next}
          </button>
          <Show when={STEPS.find((s) => s.id === step())?.skippable}>
            <button type="button" class="btn btn-ghost w-full" onClick={skip}>
              {copy.skip}
            </button>
          </Show>
        </Show>
        <Show when={is("done")}>
          <button type="button" class="btn btn-primary btn-lg w-full" disabled={busy()} onClick={() => void finish()}>
            {copy.done.go}
          </button>
        </Show>
      </div>
    </section>
  );
}

function Title(props: { text: string; why?: string }): JSX.Element {
  return (
    <>
      <h1 class="text-2xl font-bold">{props.text}</h1>
      <Show when={props.why}>
        <p class="opacity-70">{props.why}</p>
      </Show>
    </>
  );
}

function Choice(props: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" class={`btn btn-lg ${props.on ? "btn-primary" : "btn-outline"}`} aria-pressed={String(props.on) as "true" | "false"} onClick={props.onClick}>
      {props.label}
    </button>
  );
}

function Toggle(props: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label class="label flex w-full cursor-pointer justify-between gap-3 whitespace-normal py-3 text-base-content">
      <span>{props.label}</span>
      <input type="checkbox" class="toggle shrink-0" checked={props.checked} onChange={(e) => props.onChange(e.currentTarget.checked)} />
    </label>
  );
}
