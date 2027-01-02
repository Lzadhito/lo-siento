import { For, Show } from "solid-js";
import type { splitRound } from "./plan";

type Props = {
  round: NonNullable<ReturnType<typeof splitRound>>;
  /** The label due today: the round's next one, unless that doesn't fit the quick check. */
  suggested: string;
  /** The session on today. */
  selected: string | undefined;
  /** Whether a session fits today's quick check. */
  fits: (id: string) => boolean;
  onPick: (id: string) => void;
};

/** A muscle round (full body split, Push & Pull): what was trained last, what is due, and any label one tap away. */
export function MusclePicker(props: Props) {
  const labelOfId = (id: string) => props.round.pkg.sessions.find((s) => s.id === id)?.muscle ?? id;
  const line = () => {
    const { last, justCompleted, pkg } = props.round;
    const next = props.suggested;
    if (last === null) return `Start with ${next}, or pick another.`;
    // Only the full body split's days are muscles.
    if (justCompleted) return `${pkg.id === "upper_lower" ? "Every muscle trained!" : "Round done!"} New round: ${next} next.`;
    return `Last time: ${last}. Next up: ${next}.`;
  };
  const selectedLabel = () => (props.selected ? labelOfId(props.selected) : undefined);
  return (
    <div class="my-2 flex flex-col gap-2" data-testid="muscle-picker">
      <p class="text-sm font-bold" data-testid="muscle-line">{line()}</p>
      <div role="group" aria-label="Muscle to train" class={`grid gap-2 ${props.round.labels.length > 2 ? "grid-cols-4" : "grid-cols-2"}`}>
        <For each={props.round.labels}>
          {(label) => {
            const done = () => props.round.done.includes(label);
            const on = () => selectedLabel() === label;
            const id = () => props.round.sessionOf[label]!;
            return (
              <button
                type="button"
                class={`btn h-auto min-h-12 flex-col gap-0 px-1 py-1 text-xs ${done() ? "btn-success" : on() ? "btn-primary" : ""} ${on() ? "outline-primary outline-4" : ""}`}
                aria-pressed={on() ? "true" : "false"}
                disabled={!props.fits(id())}
                onClick={() => props.onPick(id())}
              >
                <span class="flex items-center gap-1">
                  {label}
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
