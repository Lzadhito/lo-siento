import { For, Show } from "solid-js";
import type { splitRound } from "./plan";

type Props = {
  round: NonNullable<ReturnType<typeof splitRound>>;
  /** The session on today. */
  selected: string | undefined;
  /** Whether a muscle fits today's quick check. */
  fits: (id: string) => boolean;
  onPick: (id: string) => void;
};

/** Full body split: what was trained last, what is left this round, and any muscle one tap away. */
export function MusclePicker(props: Props) {
  const muscle = (id: string) => props.round.pkg.sessions.find((s) => s.id === id)!.muscle!;
  const line = () => {
    const { last, next, justCompleted } = props.round;
    if (last === null) return `Start with ${muscle(next)}, or pick another.`;
    if (justCompleted) return `Every muscle trained! New round: ${muscle(next)} next.`;
    return `Last time: ${muscle(last)}. Next up: ${muscle(next)}.`;
  };
  return (
    <div class="my-2 flex flex-col gap-2" data-testid="muscle-picker">
      <p class="text-sm font-bold" data-testid="muscle-line">{line()}</p>
      <div role="group" aria-label="Muscle to train" class="grid grid-cols-4 gap-2">
        <For each={props.round.pkg.sessions}>
          {(s) => {
            const done = () => props.round.done.includes(s.id);
            const on = () => props.selected === s.id;
            return (
              <button
                type="button"
                class={`btn h-auto min-h-12 flex-col gap-0 px-1 py-1 text-xs ${done() ? "btn-success" : on() ? "btn-primary" : ""} ${on() ? "outline-primary outline-4" : ""}`}
                aria-pressed={on() ? "true" : "false"}
                disabled={!props.fits(s.id)}
                onClick={() => props.onPick(s.id)}
              >
                <span class="flex items-center gap-1">
                  {s.muscle}
                  <Show when={done()}>
                    <span aria-hidden="true">✓</span>
                    <span class="sr-only">done</span>
                  </Show>
                </span>
              </button>
            );
          }}
        </For>
      </div>
    </div>
  );
}
