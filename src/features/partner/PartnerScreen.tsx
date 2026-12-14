import { createSignal, For, Show } from "solid-js";
import { findExercise } from "../../content";
import { db } from "../../data/db";
import type { PartnerDoubt, PartnerMember, PartnerSession, Reaction } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { replyToDoubt, sendReaction, supabase } from "../../data/supabase";
import { syncNow, syncState } from "../../data/syncRunner";
import { weekStart } from "../../domain/week/week";
import * as copy from "./copy";

type Data = { members: PartnerMember[]; sessions: PartnerSession[]; doubts: PartnerDoubt[]; cheers: Reaction[] };

/** F24 partner progress and F11 replies. Reads only the partner caches, which exist only while they share. */
export function PartnerScreen() {
  const data = useLiveQuery<Data>(
    async () => ({
      members: await db.partner_members.toArray(),
      sessions: await db.partner_sessions.toArray(),
      doubts: await db.partner_doubts.toArray(),
      cheers: (await db.reactions.toArray()).filter((r) => r.deleted_at === null),
    }),
    { members: [], sessions: [], doubts: [], cheers: [] },
  );
  const [sent, setSent] = createSignal<Record<string, string>>({});
  const thisWeek = weekStart(new Date());

  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Partner</h1>
      <Show when={data().members.length > 0} fallback={<p>{copy.noPartner}</p>}>
        <For each={data().members}>
          {(m) => {
            const mine = () => data().sessions.filter((s) => s.user_id === m.user_id).sort((a, b) => b.finished_at.localeCompare(a.finished_at));
            return (
              <div class="card bg-base-200 p-4">
                <Show when={m.share_with_partner} fallback={<p>{copy.partnerHidden(m.display_name)}</p>}>
                  <p class="font-bold">{copy.partnerWeek(m.display_name, mine().filter((s) => weekStart(s.finished_at) === thisWeek).length)}</p>
                  <ul class="mt-2 flex flex-col gap-2">
                    <For each={mine().slice(0, 5)}>
                      {(s) => (
                        <li class="flex items-center justify-between">
                          <span>
                            Session {s.template}
                            {s.variant === "short" ? " (30 min)" : ""} · {new Date(s.finished_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                          </span>
                          <Show when={supabase && syncState().userId} fallback={<span />}>
                            <Show when={!sent()[s.id]} fallback={<span>{sent()[s.id]}</span>}>
                              <span class="join">
                                <For each={copy.cheers}>
                                  {(emoji) => (
                                    <button
                                      type="button"
                                      class="btn btn-sm join-item"
                                      aria-label={`Cheer ${emoji}`}
                                      onClick={async () => {
                                        await sendReaction(supabase!, { from_user: syncState().userId!, to_user: m.user_id, session_id: s.id, emoji });
                                        setSent({ ...sent(), [s.id]: emoji });
                                      }}
                                    >
                                      {emoji}
                                    </button>
                                  )}
                                </For>
                              </span>
                            </Show>
                          </Show>
                        </li>
                      )}
                    </For>
                  </ul>
                </Show>
              </div>
            );
          }}
        </For>
      </Show>

      <Show when={data().cheers.length > 0}>
        <div class="card bg-base-200 p-4" aria-label="Cheers for you">
          <h2 class="font-bold">Cheers for you</h2>
          <p class="text-2xl">{data().cheers.slice(-10).map((c) => c.emoji).join(" ")}</p>
        </div>
      </Show>

      <Show when={data().doubts.some((d) => !d.reply)}>
        <div class="card bg-base-200 p-4">
          <h2 class="font-bold">Questions for you</h2>
          <For each={data().doubts.filter((d) => !d.reply)}>
            {(d) => {
              const [text, setText] = createSignal("");
              return (
                <div class="mt-3">
                  <p class="text-sm opacity-70">{findExercise(d.exercise_id)?.name}</p>
                  <p>{d.question}</p>
                  <div class="join mt-1 w-full">
                    <input class="input join-item w-full" aria-label={`Reply to ${d.question}`} value={text()} onInput={(e) => setText(e.currentTarget.value)} />
                    <button
                      type="button"
                      class="btn join-item"
                      disabled={!text().trim() || !supabase}
                      onClick={async () => {
                        await replyToDoubt(supabase!, d.id, text().trim());
                        await syncNow();
                      }}
                    >
                      Reply
                    </button>
                  </div>
                </div>
              );
            }}
          </For>
        </div>
      </Show>
    </section>
  );
}
