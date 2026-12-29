import { createSignal, For, Show } from "solid-js";
import { Avatar } from "../../app/Avatar";
import { inviteAction, supabase, type InviteAction } from "../../data/supabase";
import { syncNow } from "../../data/syncRunner";
import type { Person, TrainInvite } from "../../data/types";
import { dayName, type InviteAnswer } from "../../domain/friends/invite";
import { Hills } from "./FeedCard";
import * as copy from "./copy";

/** Sends it and fetches the result. False without signal. */
export async function send(a: InviteAction): Promise<boolean> {
  if (!supabase || !navigator.onLine) return false;
  const ok = await inviteAction(supabase, a).catch(() => false);
  if (ok) await syncNow();
  return ok;
}

/** "Saturday morning". */
export const planLine = (i: Pick<TrainInvite, "day" | "part">, now: Date) => `${dayName(i.day, now)} ${copy.parts[i.part].toLowerCase()}`;

type Act = (a: InviteAction) => Promise<boolean>;

/** A friend asks me to train on a day. "Next time" is as welcome as "I'm in". */
export function InviteCard(props: { invite: TrainInvite; name: string; avatar?: string | null; now: Date; onAnswered: (a: InviteAnswer) => void; act?: Act }) {
  const [busy, setBusy] = createSignal(false);
  const [problem, setProblem] = createSignal(false);
  const answer = async (a: InviteAnswer) => {
    setBusy(true);
    const ok = await (props.act ?? send)({ kind: "answer", id: props.invite.id, answer: a });
    setBusy(false);
    setProblem(!ok);
    if (ok) props.onAnswered(a);
  };
  return (
    <div class="card overflow-hidden bg-base-200" aria-label={copy.inviteFrom(props.name)}>
      <Hills wide look="together" class="h-32 border-b-3 border-(--ink)">
        <Avatar name={props.name} avatar={props.avatar} size="large" />
      </Hills>
      <div class="flex flex-col gap-3 p-4">
        <span class="flex flex-col">
          <h2 class="text-xl leading-tight wrap-anywhere">{copy.inviteFrom(props.name)}</h2>
          <span>
            {copy.planKinds[props.invite.kind]} · {planLine(props.invite, props.now)}
          </span>
        </span>
        <span class="flex gap-2">
          <For each={["in", "next"] as const}>
            {(a) => (
              <button type="button" class={`btn flex-1 whitespace-nowrap ${a === "in" ? "btn-secondary" : ""}`} disabled={busy()} onClick={() => void answer(a)}>
                {copy.planAnswers[a]}
              </button>
            )}
          </For>
        </span>
        <Show when={problem()}>
          <p role="status" class="text-sm">
            {copy.needsSignal}
          </p>
        </Show>
      </div>
    </div>
  );
}

/** What is planned, one slim row each. Mine can be cancelled, theirs turned into "Next time". */
export function PlanList(props: { plans: TrainInvite[]; person: (id: string) => Pick<Person, "display_name" | "avatar">; now: Date; act?: Act }) {
  const [sure, setSure] = createSignal<string | null>(null);
  const [problem, setProblem] = createSignal(false);
  const drop = async (i: TrainInvite) => {
    if (sure() !== i.id) return setSure(i.id);
    setSure(null);
    setProblem(!(await (props.act ?? send)(i.mine ? { kind: "cancel", id: i.id } : { kind: "answer", id: i.id, answer: "next" })));
  };
  return (
    <Show when={props.plans.length > 0}>
      <ul class="flex flex-col gap-3">
        <For each={props.plans}>
          {(i) => {
            const who = () => props.person(i.user_id);
            const title = () => copy.planWith(copy.planKinds[i.kind], who().display_name);
            const status = () => (!i.mine ? copy.youreIn : i.answer === "in" ? copy.theyreIn(who().display_name) : i.answer === "next" ? copy.nextTime : copy.inviteSent);
            return (
              <li class="card flex-row items-center gap-3 bg-base-200 p-3">
                <Avatar name={who().display_name} avatar={who().avatar} />
                <span class="flex min-w-0 flex-1 flex-col">
                  <span class="font-bold wrap-anywhere">{title()}</span>
                  <span class="text-sm">{planLine(i, props.now)}</span>
                  <span class={`badge mt-1 ${!i.mine || i.answer === "in" ? "badge-accent" : ""}`}>{status()}</span>
                </span>
                <button type="button" class="btn btn-ghost min-w-11 px-2" aria-label={copy.cancelPlan(title())} onClick={() => void drop(i)}>
                  {sure() === i.id ? copy.cancelSure : <span aria-hidden="true">✕</span>}
                </button>
              </li>
            );
          }}
        </For>
      </ul>
      <Show when={problem()}>
        <p role="status" class="text-sm">
          {copy.needsSignal}
        </p>
      </Show>
    </Show>
  );
}
