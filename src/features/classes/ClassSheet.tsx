import { createSignal, Show } from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import { classTypes, findClassType, OTHER_CLASS } from "../../content";
import type { ClassLog, Profile } from "../../data/types";
import { syncNow } from "../../data/syncRunner";
import { BODY_PARTS, checkClass, dayBefore, daysAgo, EFFORTS, togglePart, type BodyPart, type Effort } from "../../domain/classes/classes";
import { CLASS_NAME_MAX } from "../../domain/constants";
import { lastLogged, saveClass } from "./actions";
import * as copy from "./copy";
import { BackClose } from "../../app/backClose";

const DURATIONS = [30, 45, 60, 90];
const DEFAULT_MINUTES = 60;
const typeRules = { ids: classTypes.map((c) => c.id), other: OTHER_CLASS };

type Props = {
  profile: Profile;
  /** Every class of this person: the last one picks the type to start with. */
  classes: readonly ClassLog[];
  /** The class to change. Left out: log a new one. */
  editing?: ClassLog;
  /** Day to start on (YYYY-MM-DD), today when left out. */
  day?: string;
  /** Already picked on Today (FB-056): no questions about what or when, it is this activity, today. */
  type?: string;
  onSaved: () => void;
};

/** FB-026: log a class or a sport in a few taps. Mount it fresh for each one: it reads its props once. */
export function ClassForm(props: Props) {
  const now = new Date();
  const old = props.editing;
  const last = lastLogged(props.type ? props.classes.filter((c) => c.class_type === props.type) : props.classes);
  const start = old ?? last;
  const firstType = props.type ?? start?.class_type ?? null;
  const [type, setType] = createSignal<string | null>(firstType);
  const [name, setName] = createSignal(start?.custom_name ?? "");
  const [parts, setParts] = createSignal<BodyPart[]>(old?.body_parts ?? findClassType(firstType)?.parts ?? []);
  const [minutes, setMinutes] = createSignal(String(old?.duration_min ?? DEFAULT_MINUTES));
  const [effort, setEffort] = createSignal<Effort | null>(old?.effort ?? null);
  const [day, setDay] = createSignal(old?.done_on ?? props.day ?? dayBefore(now, 0));
  const [busy, setBusy] = createSignal(false);

  // Today and yesterday; an older class being edited also keeps its own day.
  const days = [...new Set([dayBefore(now, 0), dayBefore(now, 1), ...(old ? [old.done_on] : [])])];
  const result = () =>
    checkClass(
      { class_type: type(), custom_name: name(), body_parts: parts(), duration_min: minutes().trim() === "" ? null : Number(minutes()), effort: effort(), done_on: day() },
      now,
      typeRules,
      old?.done_on ?? null,
    );
  const hint = () => {
    const r = result();
    return r.ok ? null : copy.hints[r.problem];
  };

  const pickType = (id: string) => {
    setType(id);
    setParts(findClassType(id)!.parts);
  };

  async function save() {
    const r = result();
    if (!r.ok || busy()) return;
    setBusy(true);
    try {
      await saveClass(props.profile, r.entry, old, now);
      void syncNow(); // friends see it right away
      props.onSaved();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      class="flex flex-col gap-4"
      aria-label={old ? copy.editTitle : copy.logTitle}
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <Show when={!props.type}>
        <Group label={copy.typeQuestion}>
          {classTypes.map((c) => (
            <Choice group="class-type" label={c.name} checked={type() === c.id} onPick={() => pickType(c.id)} />
          ))}
        </Group>
      </Show>
      <Show when={type() === OTHER_CLASS}>
        <input
          class="input input-lg w-full"
          aria-label={copy.nameLabel}
          placeholder={copy.nameLabel}
          maxlength={CLASS_NAME_MAX}
          value={name()}
          onInput={(e) => setName(e.currentTarget.value)}
        />
      </Show>

      <Group label={copy.durationQuestion}>
        {DURATIONS.map((m) => (
          <Choice group="class-minutes" label={`${m}`} checked={minutes() === String(m)} onPick={() => setMinutes(String(m))} />
        ))}
        <label class="input w-28">
          <input
            inputmode="numeric"
            maxlength={3}
            aria-label={copy.minutesLabel}
            value={minutes()}
            onInput={(e) => setMinutes(e.currentTarget.value)}
            onFocus={(e) => e.currentTarget.select()}
          />
          <span class="label">min</span>
        </label>
      </Group>

      <Group label={copy.effortQuestion}>
        {EFFORTS.map((x) => (
          <Choice group="class-effort" label={copy.effortNames[x]} checked={effort() === x} onPick={() => setEffort(x)} />
        ))}
      </Group>

      <Group label={copy.partsQuestion}>
        {BODY_PARTS.map((p) => (
          <input type="checkbox" class="btn rounded-full" aria-label={copy.partNames[p]} checked={parts().includes(p)} onChange={() => setParts(togglePart(parts(), p))} />
        ))}
      </Group>

      <Show when={!props.type}>
        <Group label={copy.dayQuestion}>
          {days.map((d) => (
            <Choice group="class-day" label={copy.dayName(daysAgo(d, now), d)} checked={day() === d} onPick={() => setDay(d)} />
          ))}
        </Group>
      </Show>

      <div>
        <Show when={hint()}>
          <p class="mb-2 text-center text-sm opacity-70">{hint()}</p>
        </Show>
        <button type="submit" class="btn btn-primary btn-lg w-full" disabled={!result().ok || busy()}>
          {copy.save}
        </button>
      </div>
    </form>
  );
}

/** The same form in a bottom sheet, from the Home calendar. */
export function ClassSheet(props: Omit<Props, "type"> & { onClose: () => void }) {
  const title = () => (props.editing ? copy.editTitle : copy.logTitle);
  return (
    // In a Portal: a card keeps a transform after its pop animation, which would trap this fixed sheet inside it.
    <Portal>
      <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label={title()}>
        <BackClose onClose={() => props.onClose()} />
        <div class="modal-box flex flex-col gap-4 px-4 pb-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">{title()}</h3>
            <button type="button" class="btn btn-circle btn-ghost" aria-label="Close" onClick={() => props.onClose()}>
              ✕
            </button>
          </div>
          <ClassForm profile={props.profile} classes={props.classes} editing={props.editing} day={props.day} onSaved={() => props.onSaved()} />
        </div>
        <button type="button" class="modal-backdrop" aria-label="Close activity sheet" onClick={() => props.onClose()} />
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
const Choice = (p: { group: string; label: string; checked: boolean; onPick: () => void }) => (
  <input type="radio" name={p.group} class="btn rounded-full" aria-label={p.label} checked={p.checked} onChange={() => p.onPick()} />
);
