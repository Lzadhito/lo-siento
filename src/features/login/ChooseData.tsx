import { createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Avatar } from "../../app/Avatar";
import type { DataChoice } from "../../data/account";
import { chooseData, leaveChoice } from "../../data/syncRunner";
import * as copy from "./copy";
import type { Preview } from "./preview";

type Side = "account" | "phone";
const OTHER: Record<Side, Side> = { account: "phone", phone: "account" };
const shortDate = (at: string) => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

/** Data on this phone and in the account: a preview of both, one tap to pick, a second to confirm what goes. */
export function ChooseData(props: { choice: DataChoice }) {
  const [picked, setPicked] = createSignal<Side | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [failed, setFailed] = createSignal(false);

  /** The app reloads when it worked. */
  async function run(work: () => Promise<boolean>) {
    setBusy(true);
    setFailed(false);
    if (await work().catch(() => false)) return;
    setFailed(true);
    setBusy(false);
  }
  const pick = (side: Side | null) => {
    setFailed(false);
    setPicked(side);
  };

  return (
    <>
      <div class="flex flex-1 flex-col justify-center gap-3">
        <h1 class="text-2xl font-bold">{copy.choice.title}</h1>
        <p class="opacity-70">{copy.choice.body}</p>
        <For each={["account", "phone"] as const}>
          {(side) => (
            <Show when={picked() !== OTHER[side]}>
              <PreviewCard title={copy.choice[side].title} data={props.choice[side]}>
                <Show
                  when={picked() === side}
                  fallback={
                    <button type="button" class="btn btn-primary w-full" disabled={busy()} onClick={() => pick(side)}>
                      {copy.choice[side].use}
                    </button>
                  }
                >
                  <p role="status">{copy.choice.removes(props.choice[OTHER[side]], OTHER[side])}</p>
                  <button type="button" class="btn btn-primary btn-lg w-full" disabled={busy()} onClick={() => void run(() => chooseData(side))}>
                    {busy() ? copy.choice.busy : copy.choice.confirm}
                  </button>
                  <button type="button" class="btn btn-ghost w-full" disabled={busy()} onClick={() => pick(null)}>
                    {copy.choice.back}
                  </button>
                </Show>
              </PreviewCard>
            </Show>
          )}
        </For>
        <Show when={failed()}>
          <div role="alert" class="alert alert-info alert-soft text-base-content">
            <span>{copy.choice.failed}</span>
          </div>
        </Show>
      </div>
      <Show when={!picked()}>
        <button type="button" class="btn btn-ghost mb-[max(1rem,env(safe-area-inset-bottom))] w-full" disabled={busy()} onClick={() => void run(leaveChoice)}>
          {copy.choice.notNow}
        </button>
      </Show>
    </>
  );
}

function PreviewCard(props: { title: string; data: Preview; children: JSX.Element }) {
  const stat = (value: string | number, label: string) => (
    <div>
      <dd class="text-xl font-bold">{value}</dd>
      <dt class="text-sm opacity-70">{label}</dt>
    </div>
  );
  return (
    <section class="card bg-base-200" aria-label={props.title}>
      <div class="card-body gap-3 p-4">
        <div class="flex items-center gap-3">
          <Avatar name={props.data.name} avatar={props.data.avatar} />
          <div class="min-w-0">
            <h2 class="font-bold">{props.title}</h2>
            <p class="truncate text-sm opacity-70">{props.data.name}</p>
          </div>
        </div>
        <dl class="grid grid-cols-3 text-center">
          {stat(props.data.workouts, copy.choice.workouts(props.data.workouts))}
          {stat(props.data.foodDays, copy.choice.foodDays(props.data.foodDays))}
          {stat(props.data.weightKg, "kg")}
        </dl>
        <p class="text-center text-sm">{copy.choice.lastWorkout(props.data.lastWorkout && shortDate(props.data.lastWorkout))}</p>
        {props.children}
      </div>
    </section>
  );
}
