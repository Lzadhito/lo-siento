import { createSignal, For, Show, untrack } from "solid-js";
import { Portal } from "@solidjs/web";
import { CUSTOM_MAX_DAYS, findExercise, patternFocus, photosFor, type Exercise } from "../../content";
import { CUSTOM_MAX_MOVES, customMoves } from "../../content/custom";
import { BackClose } from "../../app/backClose";
import { BackChip } from "./BackChip";

type Props = {
  days: string[][];
  /** Moves that aren't back-safe are off for this person (RULES.md "Barbell"). */
  pregnant: boolean;
  onSave: (days: string[][]) => void;
  onClose: () => void;
};

/** FB-104: build My plan. Days on top, the day's moves in order, and the app's exercise list to add from. */
export function CustomPlanEditor(props: Props) {
  const [days, setDays] = createSignal<string[][]>(untrack(() => (props.days.length > 0 ? props.days : [[]])));
  const [at, setAt] = createSignal(0);
  const [adding, setAdding] = createSignal(false);
  /** What is typed in the search box over the exercise list. */
  const [query, setQuery] = createSignal("");
  let searchBox: HTMLInputElement | undefined;
  const openList = () => {
    setQuery("");
    setAdding(true);
  };
  const moves = () => days()[at()] ?? [];
  const setMoves = (next: string[]) => setDays((all) => all.map((d, i) => (i === at() ? next : d)));
  const toggle = (id: string) => setMoves(moves().includes(id) ? moves().filter((m) => m !== id) : [...moves(), id]);
  const up = (i: number) => setMoves(moves().map((m, n) => (n === i - 1 ? moves()[i]! : n === i ? moves()[i - 1]! : m)));
  const empty = () => days().findIndex((d) => d.length === 0);
  /** Each word typed has to be in the exercise's name or its muscle ("chest press", "biceps curl"). */
  const matches = (text: string) => query().toLowerCase().split(/\s+/).every((word) => text.toLowerCase().includes(word));
  const groups = () =>
    Object.entries(patternFocus)
      .map(([pattern, name]) => ({ name, moves: customMoves.filter((e) => e.pattern === pattern && !(props.pregnant && e.heavy_back) && matches(`${e.name} ${name}`)) }))
      .filter((g) => g.moves.length > 0);
  /** Back steps out of the exercise list first. */
  const back = () => (adding() ? setAdding(false) : props.onClose());

  return (
    <Portal>
      <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label="My plan" onKeyDown={(e) => e.key === "Escape" && back()}>
        <BackClose onClose={() => props.onClose()} />
        <Show when={adding()}>
          <BackClose onClose={() => setAdding(false)} />
        </Show>
        <div class="modal-box flex h-[85dvh] flex-col gap-3 overflow-hidden px-4 pb-4">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">{adding() ? `Add to Day ${at() + 1}` : "My plan"}</h3>
            <button type="button" class="btn btn-circle btn-ghost" aria-label="Close" onClick={back}>
              ✕
            </button>
          </div>
          <Show
            when={adding()}
            fallback={
              <>
                <div class="flex flex-wrap gap-2" role="group" aria-label="Days">
                  <For each={days().map((_, i) => i)}>
                    {(i) => (
                      <button type="button" class={`btn ${at() === i ? "btn-primary" : ""}`} aria-pressed={at() === i ? "true" : "false"} onClick={() => setAt(i)}>
                        Day {i + 1}
                      </button>
                    )}
                  </For>
                  <Show when={days().length < CUSTOM_MAX_DAYS}>
                    <button
                      type="button"
                      class="btn btn-outline"
                      onClick={() => {
                        const n = days().length;
                        setDays((all) => [...all, []]);
                        setAt(n);
                      }}
                    >
                      + Day
                    </button>
                  </Show>
                </div>
                <div class="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
                  <ol class="flex flex-col gap-2" aria-label={`Day ${at() + 1} exercises`}>
                    <For each={moves()}>
                      {(id, i) => (
                        <li class="flex items-center gap-2 rounded-box bg-base-200 p-2">
                          <Move exercise={findExercise(id)!} />
                          <Show when={i() > 0}>
                            <button type="button" class="btn btn-circle btn-ghost" aria-label={`Move ${findExercise(id)!.name} up`} onClick={() => up(i())}>
                              ↑
                            </button>
                          </Show>
                          <button type="button" class="btn btn-circle btn-ghost" aria-label={`Remove ${findExercise(id)!.name}`} onClick={() => toggle(id)}>
                            ✕
                          </button>
                        </li>
                      )}
                    </For>
                  </ol>
                  <Show when={moves().length < CUSTOM_MAX_MOVES}>
                    <button type="button" class="btn btn-outline shrink-0" onClick={openList}>
                      + Add exercise
                    </button>
                  </Show>
                  <Show when={days().length > 1}>
                    <button
                      type="button"
                      class="btn btn-ghost shrink-0"
                      onClick={() => {
                        const gone = at();
                        setAt(Math.max(0, gone - 1));
                        setDays((all) => all.filter((_, i) => i !== gone));
                      }}
                    >
                      Remove Day {at() + 1}
                    </button>
                  </Show>
                </div>
                <button type="button" class="btn btn-primary btn-lg" disabled={empty() >= 0} onClick={() => props.onSave(days())}>
                  {empty() >= 0 ? `Add a move to Day ${empty() + 1}` : "Save and use"}
                </button>
              </>
            }
          >
            {/* The browser's own clear button looks foreign in every theme, so it is hidden and ours takes its place. */}
            <div class="input w-full shrink-0 pr-1">
              <input
                ref={searchBox}
                type="search"
                class="min-w-0 grow text-base [&::-webkit-search-cancel-button]:hidden"
                placeholder="Search exercise or muscle"
                aria-label="Search exercise or muscle"
                value={query()}
                onInput={(e) => setQuery(e.currentTarget.value)}
              />
              <Show when={query()}>
                <button
                  type="button"
                  class="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    searchBox?.focus();
                  }}
                >
                  <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </Show>
            </div>
            <div class="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
              <Show when={groups().length === 0}>
                <p class="text-sm opacity-70">Nothing found.</p>
              </Show>
              <For each={groups()}>
                {(g) => (
                  <>
                    <h4 class="mt-2 font-bold">{g.name}</h4>
                    <For each={g.moves}>
                      {(e) => (
                        <button
                          type="button"
                          class={`flex shrink-0 items-center gap-2 rounded-box bg-base-200 p-2 text-left disabled:opacity-40 ${moves().includes(e.id) ? "outline-primary outline-4 -outline-offset-4" : ""}`}
                          aria-label={e.name}
                          aria-pressed={moves().includes(e.id) ? "true" : "false"}
                          disabled={!moves().includes(e.id) && moves().length >= CUSTOM_MAX_MOVES}
                          onClick={() => toggle(e.id)}
                        >
                          <Move exercise={e} />
                          <span class="w-8 text-center text-xl" aria-hidden="true">
                            {moves().includes(e.id) ? "✓" : "+"}
                          </span>
                        </button>
                      )}
                    </For>
                  </>
                )}
              </For>
            </div>
            <button type="button" class="btn btn-primary btn-lg" onClick={() => setAdding(false)}>
              Done ({moves().length})
            </button>
          </Show>
        </div>
        <button type="button" class="modal-backdrop" aria-label="Close my plan" onClick={() => props.onClose()} />
      </div>
    </Portal>
  );
}

function Move(props: { exercise: Exercise }) {
  return (
    <>
      <Show when={photosFor(props.exercise.id)} fallback={<span class="size-14 shrink-0 rounded-lg bg-base-300" />}>
        {(p) => <img src={p().start} alt="" class="size-14 shrink-0 rounded-lg object-cover" loading="lazy" decoding="async" />}
      </Show>
      <span class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="text-sm font-semibold leading-tight">{props.exercise.name}</span>
        <BackChip exercise={props.exercise} />
      </span>
    </>
  );
}
