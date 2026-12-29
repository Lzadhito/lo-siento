import { createSignal, flush, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { answerErrors, withLevel, type Answers } from "../../domain/onboarding/answers";
import { walkRoad, type StopId } from "../../domain/onboarding/stops";
import { LEVELS, recommendLevel } from "../../domain/profile/level";
import { DAY_NAMES, toggleDay } from "../../domain/week/plan";
import { Avatar } from "../../app/Avatar";
import { toggleQuest, WORKOUT } from "../../content";
import { AVATARS } from "../../content/avatars";
import { supabase } from "../../data/supabase";
import { signIn } from "../../data/syncRunner";
import { formatHour, REMIND_HOURS } from "../notify/push";
import { CheckIcon, type CheckIconId } from "../safety/CheckIcon";
import { QuestTiles } from "../profile/QuestTiles";
import { notMedicalAdvice, screening } from "../safety/copy";
import * as copy from "./copy";
import { checkAnswers, finishOnboarding } from "./finish";
import { BellArt, ChestArt, FarCastle, Stretch, ThroneRoom } from "./Journey";
import { readDraft, saveDraft } from "./storage";

type NumberKey = "birth_year" | "height_cm" | "weight_kg";

const numOrUndefined = (s: string) => (s.trim() === "" ? undefined : Number(s));
const text = (n: number | undefined) => (n === undefined ? "" : String(n));

/** First run, all on one page (change one-page-onboarding), drawn as a road to the throne with four stops (FB-076). */
export function OnboardingScreen(props: { onDone?: () => void }) {
  const draft = readDraft();
  const [answers, setAnswers] = createSignal<Answers>(draft);
  const [errors, setErrors] = createSignal<Record<string, string>>({});
  const [busy, setBusy] = createSignal(false);
  // Numbers are typed as text; keep what was typed so "19x" isn't wiped while fixing it.
  const [typed, setTyped] = createSignal<Record<NumberKey, string>>({
    birth_year: text(draft.birth_year),
    height_cm: text(draft.height_cm),
    weight_kg: text(draft.weight_kg),
  });
  let page!: HTMLElement;

  const a = () => answers();
  /** Every change is kept on the phone, and clears the messages of the questions it answers. */
  function set(patch: Partial<Answers>) {
    const next = { ...answers(), ...patch };
    setAnswers(next);
    saveDraft(next);
    setErrors(Object.fromEntries(Object.entries(errors()).filter(([key]) => !(key in patch))));
  }
  const setNumber = (key: NumberKey, value: string) => {
    setTyped({ ...typed(), [key]: value });
    set({ [key]: numOrUndefined(value) });
  };

  const quests = () => a().side_quests ?? [];
  const picked = () => (a().days ?? []).length;
  const recommended = () => (a().sex ? recommendLevel(a().sex!) : undefined);
  const level = () => LEVELS.find((l) => l.id === withLevel(a()).level);
  /** A level that was only the recommendation follows the new sex; another pick stays. */
  const setSex = (sex: "M" | "F") => set({ sex, level: a().level === recommended() ? undefined : a().level });

  /** Same check as the button, but quiet: it only moves the avatar along the road. */
  const road = () => {
    const result = checkAnswers(withLevel(a()));
    return walkRoad(a(), new Set(result.success ? [] : Object.keys(answerErrors(result.error.issues))));
  };
  const me = () => ({ name: a().display_name, avatar: a().avatar });

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (busy()) return;
    const current = withLevel(answers());
    const result = checkAnswers(current);
    if (!result.success) {
      setErrors(answerErrors(result.error.issues));
      flush();
      const first = page.querySelector("[role=alert]")?.closest("fieldset");
      first?.scrollIntoView?.({ block: "center" });
      first?.querySelector<HTMLElement>("input, button")?.focus({ preventScroll: true });
      return;
    }
    setBusy(true);
    try {
      await finishOnboarding(current);
      props.onDone?.();
    } finally {
      setBusy(false);
    }
  }

  const err = (key: string) => (
    <Show when={errors()[key]}>
      <p id={`${key}-error`} class="flex items-center gap-1.5 text-sm font-bold" role="alert">
        <span class="status status-error shrink-0" aria-hidden="true" />
        {errors()[key]}
      </p>
    </Show>
  );
  const describedBy = (key: string) => (errors()[key] ? `${key}-error` : undefined);

  const numberField = (key: NumberKey, label: string, mode: "numeric" | "decimal", placeholder?: string) => (
    <fieldset class="fieldset min-w-0 py-0">
      <label class="fieldset-legend" for={key}>
        {label}
      </label>
      <input
        id={key}
        class="input input-lg w-full"
        inputmode={mode}
        placeholder={placeholder}
        value={typed()[key]}
        aria-describedby={describedBy(key)}
        onInput={(e) => setNumber(key, e.currentTarget.value)}
      />
      {err(key)}
    </fieldset>
  );

  return (
    <section ref={(el) => (page = el)} class="journey" aria-label="Onboarding">
      <form onSubmit={(e) => void submit(e)} novalidate>
        <FarCastle state={road().stops.who} me={me()}>
          <h1>{copy.title}</h1>
          <Show when={supabase}>
            <button type="button" class="btn btn-link btn-sm -ms-2.5 text-base-content" onClick={() => void signIn()}>
              {copy.signIn}
            </button>
          </Show>
        </FarCastle>
        <Stop id="who">
          <div class="grid grid-cols-2 gap-x-3 gap-y-1">
            <fieldset class="fieldset min-w-0 py-0">
              <label class="fieldset-legend" for="display_name">
                Nickname
              </label>
              <input
                id="display_name"
                class="input input-lg w-full"
                autocomplete="nickname"
                value={a().display_name ?? ""}
                aria-describedby={describedBy("display_name")}
                onInput={(e) => set({ display_name: e.currentTarget.value })}
              />
              {err("display_name")}
            </fieldset>
            {numberField("birth_year", "Birth year", "numeric", "e.g. 1992")}
            <div class="col-span-2">
              <Hint text={copy.nickname} />
            </div>
          </div>

          <Group legend={copy.avatar.label}>
            <div class="grid grid-cols-4 justify-items-center gap-2" role="group" aria-label={copy.avatar.label}>
              <For each={[{ id: null, label: copy.avatar.letter }, ...AVATARS]}>
                {(o) => (
                  <button
                    type="button"
                    class={`rounded-full p-1.5 ${(a().avatar ?? null) === o.id ? "bg-primary" : ""}`}
                    aria-label={o.label}
                    aria-pressed={String((a().avatar ?? null) === o.id) as "true" | "false"}
                    onClick={() => set({ avatar: o.id })}
                  >
                    <Avatar name={a().display_name} avatar={o.id} size="normal" />
                  </button>
                )}
              </For>
            </div>
            <Hint text={copy.avatar.hint} />
          </Group>
        </Stop>

        <Stretch place="forest" state={road().stops.body} me={me()} />
        <Stop id="body">
          <div class="grid grid-cols-2 gap-x-3 gap-y-1">
            {numberField("height_cm", "Height (cm)", "decimal")}
            {numberField("weight_kg", "Weight (kg)", "decimal")}
            <Group legend="Sex">
              <div class="grid grid-cols-2 gap-3">
                <Pick label="Male" on={a().sex === "M"} onClick={() => setSex("M")} />
                <Pick label="Female" on={a().sex === "F"} onClick={() => setSex("F")} />
              </div>
              {err("sex")}
              <Show when={a().sex === "F"}>
                <label class="label flex w-full cursor-pointer justify-between gap-3 whitespace-normal py-2 text-base text-base-content">
                  <span>Pregnant or breastfeeding</span>
                  <input type="checkbox" class="toggle shrink-0" checked={a().pregnant ?? false} onChange={(e) => set({ pregnant: e.currentTarget.checked })} />
                </label>
              </Show>
              <Hint text={copy.why} />
            </Group>
          </div>
        </Stop>

        <Stretch place="river" state={road().stops.plan} me={me()} />
        <Stop id="plan">
          <Group legend={copy.quests.label}>
            <QuestTiles picked={quests()} onToggle={(id) => set({ side_quests: toggleQuest(quests(), id) })} />
            {err("side_quests")}
            <Hint text={copy.quests.hint} />
          </Group>

          <Group legend={copy.days.label}>
            <div class="grid grid-cols-7 gap-1">
              <For each={DAY_NAMES}>
                {(name, i) => (
                  <Pick label={name} small on={(a().days ?? []).includes(i())} onClick={() => set({ days: toggleDay(a().days ?? [], i()) })} />
                )}
              </For>
            </div>
            <Hint text={picked() > 0 ? copy.days.count(picked()) : copy.days.none} />
          </Group>

          {/* The level sets gym weights. Without the gym the recommended one is saved, ready for later. */}
          <Show when={quests().includes(WORKOUT)}>
            <Group legend={copy.level.label}>
              <div class="grid grid-cols-3 gap-2">
                <For each={LEVELS}>{(l) => <Pick label={l.label} small on={level()?.id === l.id} onClick={() => set({ level: l.id })} />}</For>
              </div>
              {err("level")}
              <Show when={level()} fallback={<Hint text={copy.level.steady} />}>
                <p class="text-sm opacity-90" role="status">
                  {level()!.short}
                  <Show when={level()!.id === recommended()}> <span class="badge badge-primary badge-sm">Recommended</span></Show>
                </p>
              </Show>
            </Group>
          </Show>

          <Group legend={screening.question}>
            <div class="grid grid-cols-2 gap-3">
              <Pick label={screening.back} icon="back" small on={a().old_back ?? false} onClick={() => set({ old_back: !a().old_back })} />
              <Pick label={screening.knee} icon="knee" small on={a().old_knee ?? false} onClick={() => set({ old_knee: !a().old_knee })} />
            </div>
            <Hint text={notMedicalAdvice} />
          </Group>
        </Stop>

        <Stretch place="wall" state={road().stops.bag} me={me()} />
        <Stop id="bag">
          <div class="grid grid-cols-2 gap-x-3 gap-y-1">
            <fieldset class="fieldset min-w-0 py-0">
              <BellArt />
              <label class="fieldset-legend" for="remind_hour">
                {copy.reminder.label}
              </label>
              <select
                id="remind_hour"
                class="select select-lg w-full ps-3 pe-7 text-base"
                value={a().remind_hour ?? ""}
                onChange={(e) => set({ remind_hour: numOrUndefined(e.currentTarget.value) ?? null })}
              >
                <option value="">{copy.reminder.off}</option>
                <For each={REMIND_HOURS}>{(h) => <option value={h}>{formatHour(h)}</option>}</For>
              </select>
            </fieldset>
            <fieldset class="fieldset min-w-0 py-0">
              <ChestArt />
              <label class="fieldset-legend" for="treat">
                {copy.treat.label}
              </label>
              <input
                id="treat"
                class="input input-lg w-full px-3 text-base"
                placeholder={copy.treat.placeholder}
                maxlength={80}
                value={a().treat ?? ""}
                onInput={(e) => set({ treat: e.currentTarget.value })}
              />
            </fieldset>
            <div class="col-span-2">
              <Hint text={a().remind_hour == null ? copy.treat.hint : picked() > 0 ? copy.reminder.needsAccount : copy.reminder.needsDays} />
            </div>
          </div>
        </Stop>

        <ThroneRoom arrived={road().atThrone} me={me()}>
          <button type="submit" class="btn btn-primary btn-lg w-full" disabled={busy()}>
            {copy.go}
          </button>
        </ThroneRoom>
      </form>
    </section>
  );
}

/** One stop on the road: a card with its questions, on the ground of that place. */
function Stop(props: { id: StopId; children: JSX.Element }) {
  return (
    <div class={`journey-ground-${props.id} -mt-px px-4 pb-1`}>
      <div class="card bg-base-100">
        <div class="card-body gap-2 px-3.5 pt-5 pb-4">
          <h2 class="text-center text-2xl">{copy.stops[props.id]}</h2>
          {props.children}
        </div>
      </div>
    </div>
  );
}

function Group(props: { legend: string; children: JSX.Element }) {
  return (
    <fieldset class="fieldset col-span-2 min-w-0 py-0">
      <legend class="fieldset-legend">{props.legend}</legend>
      {props.children}
    </fieldset>
  );
}

function Hint(props: { text: string }) {
  return <p class="text-sm opacity-70">{props.text}</p>;
}

function Pick(props: { label: string; on: boolean; small?: boolean; icon?: CheckIconId; onClick: () => void }) {
  return (
    <button
      type="button"
      class={`btn ${props.small ? "h-12 px-1 leading-tight" : "btn-lg"} ${props.on ? "btn-primary" : "btn-outline"}`}
      aria-pressed={String(props.on) as "true" | "false"}
      onClick={props.onClick}
    >
      <Show when={props.icon}>{(id) => <CheckIcon id={id()} />}</Show>
      {props.label}
    </button>
  );
}
