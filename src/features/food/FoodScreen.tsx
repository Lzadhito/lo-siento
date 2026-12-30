import { MainTabs } from "../../app/MainTabs";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { FoodLog, Profile } from "../../data/types";
import { foods } from "../../content";
import type { Food } from "../../content/schemas";
import { search } from "../../domain/nutrition/search";
import { ideas, onDay, remaining, totals, type Option } from "../../domain/nutrition/today";
import { useProfile } from "../profile/profileStore";
import { logCatalogFood, logMyFood, logText, removeLog, saveAsMyFood } from "./actions";
import * as copy from "./copy";
import { signIn, syncNow, syncState } from "../../data/syncRunner";
import { supabase } from "../../data/supabase";
import { correctLog } from "./estimate";
import { itemsOf } from "./actions";
import { allowanceFor, readFood, type FoodData } from "./data";
import { AmountPicker, type AmountBase } from "./AmountPicker";
import { closeGap, dropIn, middle, sendMeal } from "../../app/motion";
import { rolling } from "./rolling";

export function FoodScreen() {
  const { profile } = useProfile();
  return <Show when={profile()}>{(p) => <FoodFlow profile={p()} />}</Show>;
}

const num = (s: string) => (s.trim() === "" || Number.isNaN(Number(s)) ? null : Number(s));
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

type Pick = { kind: "catalog"; food: Food } | { kind: "mine"; id: string };

function FoodFlow(props: { profile: Profile }) {
  const data = useLiveQuery<FoodData | null>(() => readFood(props.profile.id), null);
  const [query, setQuery] = createSignal("");
  const [text, setText] = createSignal("");
  const [kcal, setKcal] = createSignal("");
  const [protein, setProtein] = createSignal("");
  const [note, setNote] = createSignal("");
  /** FB-028: the searched food waiting for its amount. */
  const [picked, setPicked] = createSignal<(AmountBase & { key: string; pick: Pick }) | null>(null);

  const allowance = createMemo(() => (data() ? allowanceFor(props.profile, data()!.metrics, new Date().getFullYear()) : null));
  const today = createMemo(() => (data() ? onDay(data()!.logs, new Date()) : []));
  const eaten = createMemo(() => totals(today()));
  const left = createMemo(() => (allowance() ? remaining(allowance()!, eaten()) : null));

  const pool = createMemo<(Option & { pick: Pick; verified: boolean })[]>(() => [
    ...foods.map((f) => ({ id: f.id, name: f.name, kcal: f.kcal, protein_g: f.protein_g, verified: f.verified, pick: { kind: "catalog" as const, food: f } })),
    ...(data()?.myFoods ?? []).map((m) => ({ id: m.id, name: m.name, kcal: m.kcal, protein_g: m.protein_g, verified: true, pick: { kind: "mine" as const, id: m.id } })),
  ]);
  const results = createMemo(() => search(pool(), query()));
  const todaysIdeas = createMemo(() => (left() ? ideas(pool(), left()!) : null));

  // FB-087: "Left today" rolls, a new meal drops into the list, and a removed one leaves no jump.
  let kcalNumber: HTMLSpanElement | undefined;
  let proteinNumber: HTMLSpanElement | undefined;
  const shownKcal = rolling(() => left()?.kcal, () => kcalNumber);
  const shownProtein = rolling(() => left()?.protein_g, () => proteinNumber);
  /** Entries that were already there. Null until the first read, so opening the page moves nothing. */
  let known: Set<string> | null = null;
  createEffect(
    () => (data() ? today().map((l) => l.id) : null),
    (ids) => {
      if (ids) known ??= new Set(ids);
    },
  );
  /** The entries under a removed one, and how far they have to come up. */
  let gap = { ids: new Set<string>(), height: 0 };
  const arrive = (el: HTMLLIElement, id: string) => {
    if (gap.ids.delete(id)) closeGap(el, gap.height);
    if (!known || known.has(id)) return;
    known.add(id);
    el.classList.add("meal-new");
    dropIn(el);
  };
  function remove(log: FoodLog, button: Element) {
    const row = button.closest("li")!;
    const all = today().map((l) => l.id);
    gap = { ids: new Set(all.slice(all.indexOf(log.id) + 1)), height: row.offsetHeight };
    void removeLog(log);
  }

  async function logPick(pick: Pick, name: string, amount?: number, button?: Element) {
    if (button) sendMeal(middle(button), kcalNumber, name);
    setQuery("");
    setPicked(null);
    setNote(`Logged ${name}.`);
    if (pick.kind === "catalog") await logCatalogFood(props.profile, pick.food, undefined, amount);
    else {
      const mine = data()?.myFoods.find((m) => m.id === pick.id);
      if (mine) await logMyFood(props.profile, mine, undefined, amount);
    }
  }

  function choose(r: Option & { pick: Pick; verified: boolean }) {
    const p = r.pick;
    const base = { name: r.name, kcal: r.kcal, protein_g: r.protein_g, verified: r.verified };
    setNote("");
    setPicked(
      p.kind === "catalog"
        ? { ...base, key: p.food.id, pick: p, unit: "g", usual: p.food.grams, portion: p.food.portion }
        : { ...base, key: p.id, pick: p, unit: "servings", usual: 1, portion: null },
    );
  }

  async function submitText(event: SubmitEvent) {
    event.preventDefault();
    const name = text().trim();
    if (!name) return;
    const k = num(kcal());
    const p = num(protein());
    sendMeal(middle(event.submitter ?? (event.currentTarget as Element)), kcalNumber, name);
    setText("");
    setKcal("");
    setProtein("");
    setNote(k === null ? `Saved ${name}. ${copy.pendingItem}.` : `Logged ${name}.`);
    await logText(props.profile, name, k, p);
    // Online and signed in: estimate it right away (cp08). Otherwise it waits.
    if (k === null) void syncNow();
  }

  return (
    <section class="moves flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Food</h1>
      <MainTabs />

      <Show when={allowance() && left()}>
        <div class="card bg-base-200 p-4" aria-label="Today">
          <p class="text-sm opacity-70">Left today</p>
          <p class="text-4xl font-bold">
            <span ref={kcalNumber} class="inline-block">{shownKcal()}</span> <span class="text-lg font-normal">kcal</span>
          </p>
          <p>
            <span ref={proteinNumber} class="inline-block">{shownProtein()}</span> g protein to go
          </p>
          <p class="mt-2 text-sm opacity-70">
            Eaten {eaten().kcal} of {allowance()!.kcal} kcal · {eaten().protein_g} of {allowance()!.protein_g} g protein
          </p>
          <Show when={eaten().pending > 0}>
            <p class="mt-1 text-sm">{copy.pendingNote(eaten().pending)}</p>
          </Show>
          <Show when={!allowance()!.deficit && props.profile.is_pregnant_or_breastfeeding}>
            <p class="mt-1 text-sm">{copy.pregnantNote}</p>
          </Show>
          <Show when={!props.profile.is_pregnant_or_breastfeeding && allowance()!.fuel}>
            {(r) => (
              <div role="status" aria-label="Fuel check" class="mt-2 text-sm">
                <p>{copy.fuelNote[r()]}</p>
                <p class="opacity-70">{copy.fuelDoctor}</p>
              </div>
            )}
          </Show>
          <p class="mt-1 text-xs opacity-60">{copy.estimateNote}</p>
        </div>
      </Show>

      <p class="text-sm" role="status">
        {note()}
      </p>

      <Show when={(data()?.myFoods.length ?? 0) > 0}>
        <div>
          <h2 class="mb-2 font-bold">My food</h2>
          <div class="flex flex-wrap gap-2">
            <For each={data()!.myFoods}>
              {(m) => (
                <button type="button" class="btn btn-outline" aria-label={`Log ${m.name}`} onClick={(e) => logPick({ kind: "mine", id: m.id }, m.name, undefined, e.currentTarget)}>
                  {m.name} <span class="opacity-60">{m.kcal}</span>
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>

      <div class="grid grid-cols-3 gap-2">
        <a href="/food/warteg" class="btn btn-outline whitespace-nowrap px-1">
          Warteg mode
        </a>
        <a href="/food/browse" class="btn btn-outline whitespace-nowrap px-1">
          Browse food
        </a>
        <a href="/food/home-menu" class="btn btn-outline whitespace-nowrap px-1">
          Home menu
        </a>
      </div>

      <label class="input input-lg w-full">
        <span class="label">Search</span>
        <input type="search" aria-label="Search food" placeholder="tempe, nasi, telur..." value={query()} onInput={(e) => { setPicked(null); setQuery(e.currentTarget.value); }} />
      </label>
      <Show when={picked()} keyed>
        {(b) => <AmountPicker base={b} onLog={(amount, button) => void logPick(b.pick, b.name, amount, button)} onCancel={() => setPicked(null)} />}
      </Show>
      <Show when={!picked() && query().trim() !== ""}>
        <ul class="list rounded-box bg-base-200" aria-label="Search results">
          <For each={results()} fallback={<li class="list-row opacity-70">Nothing found. Type it below instead.</li>}>
            {(r) => (
              <li>
                <button type="button" class="list-row w-full items-center text-left" aria-label={`Pick ${r.name}`} onClick={() => choose(r)}>
                  <div class="list-col-grow min-w-0">
                    <div class="font-medium">{r.name}</div>
                    <div class="text-sm whitespace-nowrap opacity-70">
                      {r.kcal} kcal · {r.protein_g} g
                    </div>
                  </div>
                  <Show when={!r.verified}>
                    <span class="badge badge-ghost badge-sm">{copy.unverifiedBadge}</span>
                  </Show>
                </button>
              </li>
            )}
          </For>
        </ul>
      </Show>

      <form class="card bg-base-200 flex flex-col gap-2 p-4" onSubmit={submitText} aria-label="Something else">
        <h2 class="font-bold">Something else</h2>
        <input class="input input-lg w-full" aria-label="What did you eat?" placeholder="What did you eat?" value={text()} onInput={(e) => setText(e.currentTarget.value)} />
        <div class="flex gap-2">
          <input class="input w-full" inputmode="numeric" aria-label="kcal (optional)" placeholder="kcal (optional)" value={kcal()} onInput={(e) => setKcal(e.currentTarget.value)} />
          <input class="input w-full" inputmode="numeric" aria-label="Protein g (optional)" placeholder="protein g" value={protein()} onInput={(e) => setProtein(e.currentTarget.value)} />
        </div>
        <Show
          when={supabase && !syncState().signedIn}
          fallback={<p class="text-xs opacity-60">No numbers? It's saved now and estimated later.</p>}
        >
          <p class="text-xs opacity-60">{copy.estimateNeedsAccount}</p>
          <button type="button" class="btn btn-ghost btn-sm self-start px-0" onClick={() => void signIn()}>
            Sign in for estimates
          </button>
        </Show>
        <button type="submit" class="btn btn-primary btn-lg">
          Save
        </button>
      </form>

      <div>
        <h2 class="mb-2 font-bold">Today</h2>
        <ul class="list rounded-box bg-base-200" aria-label="Today's food">
          <For each={today()} fallback={<li class="list-row opacity-70">{copy.emptyToday}</li>}>
            {(log) => <LogRow log={log} profile={props.profile} data={data()!} ref={(el) => arrive(el, log.id)} onRemove={(button) => remove(log, button)} />}
          </For>
        </ul>
      </div>

      <Show when={todaysIdeas() && todaysIdeas()!.options.length > 0}>
        <div class="card bg-base-200 p-4">
          <Show
            when={todaysIdeas()!.kind === "fits"}
            fallback={
              <>
                <h2 class="font-bold">{copy.tomorrowNormal}</h2>
                <p class="text-sm opacity-70">{copy.lightestTitle}</p>
              </>
            }
          >
            <h2 class="font-bold">{copy.ideasTitle}</h2>
          </Show>
          <ul class="mt-2 flex flex-col gap-1">
            <For each={todaysIdeas()!.options}>
              {(o) => (
                <li>
                  {o.name} <span class="text-sm opacity-70">· {o.kcal} kcal · {o.protein_g} g protein</span>
                </li>
              )}
            </For>
          </ul>
        </div>
      </Show>

      <a href="/weight" class="btn btn-outline btn-lg">
        Weight and waist
      </a>
    </section>
  );
}

function LogRow(props: { log: FoodLog; profile: Profile; data: FoodData; ref: (el: HTMLLIElement) => void; onRemove: (button: Element) => void }) {
  const saved = () => props.data.myFoods.some((m) => m.name.toLowerCase() === props.log.text.toLowerCase());
  const [fixing, setFixing] = createSignal(false);
  const [kcal, setKcal] = createSignal("");
  const [protein, setProtein] = createSignal("");
  const ai = () => props.log.source === "ai";
  const detail = () => {
    const l = props.log;
    if (l.kcal === null) return copy.pendingItem;
    const range = ai() && l.kcal_min != null && l.kcal_max != null && !l.corrected ? ` (${l.kcal_min} to ${l.kcal_max})` : "";
    return `${ai() && !l.corrected ? "about " : ""}${l.kcal} kcal${range} · ${l.protein_g ?? 0} g`;
  };
  return (
    <li ref={(el) => props.ref(el)} class="list-row">
      <div class="list-col-grow min-w-0">
        <div class="font-medium">
          {props.log.text}
          <Show when={ai()}>
            <span class="badge badge-ghost badge-sm ml-1">{props.log.corrected ? copy.aiCorrectedBadge : copy.aiBadge}</span>
          </Show>
        </div>
        <div class="text-sm opacity-70">
          <span class="whitespace-nowrap">{time(props.log.eaten_at)} · </span>
          <span>{detail()}</span>
          <Show when={props.log.kcal === null}>
            <span class="waiting-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </Show>
        </div>
        <Show when={ai() && itemsOf(props.log).length > 1}>
          <ul class="text-xs opacity-70">
            <For each={itemsOf(props.log)}>{(i) => <li>{i.name}, {i.portion}: {i.kcal} kcal</li>}</For>
          </ul>
        </Show>
        <Show
          when={fixing()}
          fallback={
            <div class="-ml-3 mt-1 flex flex-wrap gap-1">
              <Show when={props.log.kcal !== null}>
                <button
                  type="button"
                  class="btn btn-sm btn-ghost"
                  aria-label={`Fix ${props.log.text}`}
                  onClick={() => {
                    setKcal(String(props.log.kcal ?? ""));
                    setProtein(String(props.log.protein_g ?? ""));
                    setFixing(true);
                  }}
                >
                  Fix
                </button>
              </Show>
              <Show when={props.log.kcal !== null && props.log.source !== "saved" && !saved()}>
                <button type="button" class="btn btn-sm btn-ghost" aria-label={`Save ${props.log.text} as my food`} onClick={() => saveAsMyFood(props.profile, props.log, props.data.myFoods)}>
                  Save
                </button>
              </Show>
              <button type="button" class="btn btn-sm btn-ghost" aria-label={`Remove ${props.log.text}`} onClick={(e) => props.onRemove(e.currentTarget)}>
                Remove
              </button>
            </div>
          }
        >
          <form
            class="mt-2 flex flex-col gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              const k = num(kcal());
              if (k === null) return;
              setFixing(false);
              await correctLog(props.log, k, num(protein()) ?? props.log.protein_g ?? 0);
            }}
          >
            <div class="grid grid-cols-2 gap-2">
              <label class="input w-full">
                <input inputmode="numeric" aria-label={`kcal for ${props.log.text}`} value={kcal()} onInput={(e) => setKcal(e.currentTarget.value)} />
                <span class="label">kcal</span>
              </label>
              <label class="input w-full">
                <input inputmode="numeric" aria-label={`Protein for ${props.log.text}`} value={protein()} onInput={(e) => setProtein(e.currentTarget.value)} />
                <span class="label">g protein</span>
              </label>
            </div>
            <div class="flex gap-2">
              <button type="submit" class="btn btn-primary flex-1">
                OK
              </button>
              <button type="button" class="btn btn-ghost flex-1" onClick={() => setFixing(false)}>
                Cancel
              </button>
            </div>
          </form>
        </Show>
      </div>
    </li>
  );
}
