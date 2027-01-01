import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { Profile } from "../../data/types";
import { allTime, pickedRange, shareSummary, squares, thisMonth } from "../../domain/consistency/shareSummary";
import { localDate } from "../../domain/week/week";
import { countedWorkouts } from "../session/history";
import * as copy from "./copy";
import type { Progress } from "./data";
import { renderCard, type ShareCard } from "./shareCard";
import { fullDay, hoursText, kgByDay, minutesByDay } from "./shareData";
import { BackClose } from "../../app/backClose";

type RangeId = keyof typeof copy.shareRanges;

/** FB-053: a picture of your progress for the phone's share menu, where Instagram and other apps are listed. */
export function ShareProgress(props: { profile: Profile; data: Progress }) {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => setOpen(true)}>
        {copy.shareOpen}
      </button>
      <Show when={open()}>
        <ShareSheet profile={props.profile} data={props.data} onClose={() => setOpen(false)} />
      </Show>
    </>
  );
}

function ShareSheet(props: { profile: Profile; data: Progress; onClose: () => void }) {
  const now = new Date();
  const today = localDate(now);
  const counted = createMemo(() => countedWorkouts(props.data.training));
  const [which, setWhich] = createSignal<RangeId>("all");
  const [from, setFrom] = createSignal(allTime(counted(), now).from);
  const [to, setTo] = createSignal(today);
  const range = () => (which() === "all" ? allTime(counted(), now) : which() === "month" ? thisMonth(now) : pickedRange(from(), to(), now));
  const source = createMemo(() => ({ counted: counted(), target: props.profile.sessions_per_week, minutes: minutesByDay(props.data.training), kg: kgByDay(props.data.training) }));
  /** Null when there is nothing to show. */
  const card = createMemo((): ShareCard | null => {
    const r = range();
    const s = shareSummary(source(), r, now);
    if (s.workouts === 0) return null;
    const grid = squares(s.days, r);
    return {
      when: which() === "all" ? copy.shareSince(fullDay(r.from)) : r.from === r.to ? fullDay(r.from) : `${fullDay(r.from)} to ${fullDay(r.to)}`,
      big: String(s.workouts),
      bigLabel: copy.shareWorkouts(s.workouts),
      squares: grid,
      squareNote: copy.shareSquare[grid.kind],
      stats: [
        ...(s.bestRun > 1 ? [{ value: String(s.bestRun), label: copy.shareRun }] : []),
        ...(s.minutes > 0 ? [{ value: hoursText(s.minutes), label: copy.shareMoving }] : []),
        ...(s.kg > 0 ? [{ value: s.kg.toLocaleString("en-GB"), label: copy.shareLifted }] : []),
      ],
    };
  });
  const described = () => {
    const c = card();
    return c ? `${copy.sharePicture}: ${[c.when, `${c.big} ${c.bigLabel}`, ...c.stats.map((s) => `${s.value} ${s.label}`)].join(", ")}` : copy.sharePicture;
  };

  let canvas: HTMLCanvasElement | undefined;
  /** Made before the tap: iPhone only opens the share menu straight from a tap, not after waiting for a picture. */
  const [file, setFile] = createSignal<File | null>(null);
  const [failed, setFailed] = createSignal(false);
  let round = 0;
  createEffect(card, (c) => {
    const mine = ++round;
    setFile(null);
    if (!c) return void setFailed(false);
    void renderCard(canvas!, c).then(
      (f) => mine === round && (setFailed(false), setFile(f)),
      () => mine === round && setFailed(true),
    );
  });

  const canShare = () => !!file() && !!navigator.canShare?.({ files: [file()!] });
  const share = () => {
    // Closing the share menu without picking an app also ends up here, and needs no message.
    void navigator.share({ files: [file()!] }).catch(() => undefined);
  };
  const save = () => {
    const url = URL.createObjectURL(file()!);
    const a = document.createElement("a");
    a.href = url;
    a.download = file()!.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const day = (label: string, value: () => string, set: (v: string) => void) => (
    <label class="flex min-w-0 flex-col gap-1 text-sm font-medium">
      {label}
      {/* Clearing the field keeps the last day. */}
      <input type="date" class="input w-full min-w-0 px-2" max={today} value={value()} onChange={(e) => e.currentTarget.value && set(e.currentTarget.value)} />
    </label>
  );

  return (
    <Portal>
      <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label={copy.shareOpen}>
        <BackClose onClose={() => props.onClose()} />
        <div class="modal-box flex flex-col gap-3 px-4 pb-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">{copy.shareOpen}</h3>
            <button type="button" class="btn btn-circle btn-ghost" aria-label="Close" onClick={() => props.onClose()}>
              ✕
            </button>
          </div>
          <div class="join w-full" role="group" aria-label={copy.shareWhen}>
            <For each={Object.entries(copy.shareRanges) as [RangeId, string][]}>
              {([id, label]) => (
                <button type="button" class={`btn join-item flex-1 px-1 ${which() === id ? "btn-primary" : ""}`} aria-pressed={which() === id ? "true" : "false"} onClick={() => setWhich(id)}>
                  {label}
                </button>
              )}
            </For>
          </div>
          <Show when={which() === "pick"}>
            <div class="grid grid-cols-2 gap-2">
              {day(copy.shareFrom, from, setFrom)}
              {day(copy.shareTo, to, setTo)}
            </div>
          </Show>
          <Show when={!card()}>
            <p class="py-8 text-center" role="status">
              {copy.shareNothing}
            </p>
          </Show>
          <canvas ref={canvas} class={`mx-auto w-auto rounded-box ${which() === "pick" ? "h-[36dvh]" : "h-[46dvh]"} ${card() ? "" : "hidden"}`} role="img" aria-label={described()} />
          <Show when={failed()}>
            <p class="text-sm" role="status">
              {copy.shareFailed}
            </p>
          </Show>
          <Show when={canShare()}>
            <button type="button" class="btn btn-primary btn-lg w-full" onClick={share}>
              {copy.shareSend}
            </button>
            <p class="text-sm opacity-70">{copy.shareHow}</p>
          </Show>
          <button type="button" class={`btn w-full ${canShare() || !file() ? "" : "btn-primary btn-lg"}`} disabled={!file()} onClick={save}>
            {copy.shareSave}
          </button>
        </div>
      </div>
    </Portal>
  );
}
