import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import { list } from "../../data/repo";
import type { BodyMetric, Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { weightDays } from "../../domain/body/trend";
import { weekStreak } from "../../domain/consistency/consistency";
import * as copy from "./copy";
import type { Progress } from "./data";
import { dayLabel, fullestLift, lifts, unitOf } from "./lifts";
import { renderCard, type ShareCard } from "./shareCard";

const NO_CHART = "none";
const BODY = "body";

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
  const metrics = useLiveQuery<BodyMetric[]>(() => list("body_metrics", (m) => m.profile_id === props.profile.id), []);
  const all = createMemo(() => lifts(props.data.training));
  /** Never body weight by itself: that is only ever the person's own pick. */
  const [pick, setPick] = createSignal<string | null>(null);
  const chosen = () => pick() ?? fullestLift(all())?.id ?? NO_CHART;
  const weights = createMemo(() => weightDays(metrics()));
  const chart = (): ShareCard["chart"] => {
    if (chosen() === BODY) return { title: copy.shareBody, unit: "kg", days: weights().map((d) => ({ day: d.day, value: d.value, label: dayLabel(d.day) })) };
    const l = all().find((x) => x.id === chosen());
    return l ? { title: l.name, unit: unitOf(l.history.metric, l.timed), days: l.history.days.map((d) => ({ day: d.day, value: d.value, label: dayLabel(d.day) })) } : null;
  };
  const streak = () => weekStreak(props.data.weeks);
  const card = createMemo((): ShareCard => ({ headline: copy.totalSessions(props.data.sessions), streak: streak() > 0 ? copy.streak(streak()) : null, chart: chart() }));

  let canvas: HTMLCanvasElement | undefined;
  /** Made before the tap: iPhone only opens the share menu straight from a tap, not after waiting for a picture. */
  const [file, setFile] = createSignal<File | null>(null);
  const [failed, setFailed] = createSignal(false);
  let round = 0;
  createEffect(card, (c) => {
    const mine = ++round;
    setFile(null);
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

  return (
    <Portal>
      <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label={copy.shareOpen}>
        <div class="modal-box flex flex-col gap-3 px-4 pb-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">{copy.shareOpen}</h3>
            <button type="button" class="btn btn-circle btn-ghost" aria-label="Close" onClick={() => props.onClose()}>
              ✕
            </button>
          </div>
          <select class="select w-full" aria-label={copy.sharePick} value={chosen()} onChange={(e) => setPick(e.currentTarget.value)}>
            <option value={NO_CHART} selected={chosen() === NO_CHART}>
              {copy.shareNoChart}
            </option>
            <For each={all()}>{(l) => <option value={l.id} selected={chosen() === l.id}>{l.name}</option>}</For>
            <Show when={weights().length > 0}>
              <option value={BODY} selected={chosen() === BODY}>
                {copy.shareBody}
              </option>
            </Show>
          </select>
          <canvas ref={canvas} class="mx-auto h-[46dvh] w-auto rounded-box" role="img" aria-label={copy.sharePicture} />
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
