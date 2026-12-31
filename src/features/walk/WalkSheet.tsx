import { createSignal, Show } from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import { moveTypes } from "../../content";
import type { ClassLog, Profile } from "../../data/types";
import { syncNow } from "../../data/syncRunner";
import { dayBefore, daysAgo, EFFORTS, type Effort } from "../../domain/classes/classes";
import { CLASS_MAX_MINUTES, CLASS_MIN_MINUTES, WALK_LEVELS } from "../../domain/constants";
import { dayName, hints, minutesLabel } from "../classes/copy";
import { saveWalk } from "./actions";
import * as copy from "./copy";
import { BackClose } from "../../app/backClose";

type Props = {
  profile: Profile;
  /** The walk to change. Left out: log a new one. */
  editing?: ClassLog;
  /** What was picked on the Walk page. */
  move?: string;
  /** Filled in by the timer. */
  start?: { move: string; minutes: number; day: string };
  onSaved: (message: string) => void;
  onClose: () => void;
};

/** FB-048: save a walk. Only the minutes are needed; everything else has a sensible answer. Mount it fresh each time. */
export function WalkSheet(props: Props) {
  const now = new Date();
  const old = props.editing;
  const [move, setMove] = createSignal(old?.class_type ?? props.start?.move ?? props.move ?? "walk");
  const [minutes, setMinutes] = createSignal(String(old?.duration_min ?? props.start?.minutes ?? WALK_LEVELS[0]));
  const [effort, setEffort] = createSignal<Effort | null>(old?.effort ?? null);
  const [day, setDay] = createSignal(old?.done_on ?? props.start?.day ?? dayBefore(now, 0));
  const [busy, setBusy] = createSignal(false);
  const days = [...new Set([dayBefore(now, 0), dayBefore(now, 1), ...(old ? [old.done_on] : [])])];
  const valid = () => {
    const n = Number(minutes());
    return minutes().trim() !== "" && Number.isInteger(n) && n >= CLASS_MIN_MINUTES && n <= CLASS_MAX_MINUTES;
  };

  async function save() {
    if (!valid() || busy()) return;
    setBusy(true);
    try {
      // No answer to "How did it feel?" is saved as Good.
      props.onSaved(await saveWalk(props.profile, { move: move(), minutes: Number(minutes()), effort: effort() ?? "solid", day: day() }, old));
      void syncNow(); // friends see it right away
    } finally {
      setBusy(false);
    }
  }

  return (
    // In a Portal: a card keeps a transform after its pop animation, which would trap this fixed sheet inside it.
    <Portal>
      <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label={old ? copy.editTitle : copy.logTitle}>
        <BackClose onClose={() => props.onClose()} />
        <form
          class="modal-box flex flex-col gap-4 px-4 pb-6"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">{old ? copy.editTitle : copy.logTitle}</h3>
            <button type="button" class="btn btn-circle btn-ghost" aria-label="Close" onClick={() => props.onClose()}>
              ✕
            </button>
          </div>
          <Group label={copy.kindQuestion}>
            {moveTypes.map((m) => (
              <Choice group="walk-kind" label={m.name} checked={move() === m.id} onPick={() => setMove(m.id)} />
            ))}
          </Group>
          <Group label={copy.howLong}>
            {WALK_LEVELS.map((m) => (
              <Choice group="walk-minutes" label={`${m}`} checked={minutes() === String(m)} onPick={() => setMinutes(String(m))} />
            ))}
            <label class="input w-28">
              <input inputmode="numeric" maxlength={3} aria-label={minutesLabel} value={minutes()} onInput={(e) => setMinutes(e.currentTarget.value)} onFocus={(e) => e.currentTarget.select()} />
              <span class="label">min</span>
            </label>
          </Group>
          <Group label={copy.feelQuestion}>
            {EFFORTS.map((x) => (
              <Choice group="walk-feel" label={copy.feels[x]} checked={effort() === x} onPick={() => setEffort(x)} />
            ))}
          </Group>
          <Show when={!props.start}>
            <Group label={copy.dayQuestion}>
              {days.map((d) => (
                <Choice group="walk-day" label={dayName(daysAgo(d, now), d)} checked={day() === d} onPick={() => setDay(d)} />
              ))}
            </Group>
          </Show>
          <div>
            <Show when={!valid()}>
              <p class="mb-2 text-center text-sm opacity-70">{hints.duration}</p>
            </Show>
            <button type="submit" class="btn btn-primary btn-lg w-full" disabled={!valid() || busy()}>
              {copy.save}
            </button>
          </div>
        </form>
        <button type="button" class="modal-backdrop" aria-label="Close walk sheet" onClick={() => props.onClose()} />
      </div>
    </Portal>
  );
}

const Group = (p: { label: string; children: JSX.Element }) => (
  <div role="group" aria-label={p.label}>
    <p class="font-semibold">{p.label}</p>
    <div class="mt-2 flex flex-wrap items-center gap-2">{p.children}</div>
  </div>
);

/** One choice of a group: a daisyUI radio that looks like a chip. */
export const Choice = (p: { group: string; label: string; checked: boolean; onPick: () => void }) => (
  <input type="radio" name={p.group} class="btn rounded-full" aria-label={p.label} checked={p.checked} onChange={() => p.onPick()} />
);
