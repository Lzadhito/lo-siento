import { createMemo, createSignal, For, Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { db } from "../../data/db";
import type { Profile, TogetherDay } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { fresh, rewardMilestone, unlocked } from "../../domain/achievements/achievements";
import { newTogether } from "../../domain/friends/ask";
import { nameList } from "../../domain/friends/highFive";
import * as friends from "../friends/copy";
import { markSeen as markFriendsSeen, seenIds } from "../friends/seen";
import { claimReward } from "../progress/actions";
import { openSession, readTraining } from "../session/history";
import { PATH_STEPS } from "../../domain/constants";
import { newCrown } from "../../domain/quest/crown";
import { stepOnPath } from "../../domain/quest/quest";
import * as quest from "../quest/copy";
import { ISTIQAMAH_URL, istiqamah } from "../istiqamah/links";
import { questOf, type Quest } from "../quest/data";
import { Crowning } from "../quest/Crowning";
import { Road } from "../quest/Road";
import { markStepsSeen, readStepsSeen } from "../quest/seen";
import * as copy from "./copy";
import { readAchievements, type AchievementsData } from "./data";
import { markSeen, readSeen } from "./seen";

type Data = AchievementsData & { inSession: boolean; quest: Quest; together: TogetherDay[] };

/**
 * cp11 reward moment: a short celebration after every workout (FB-048: the step, one true win) and when something new
 * unlocks or a friend trained the same day (FB-049), all in one dialog. Waits until no session is open,
 * so it never interrupts sets; right after "Finish session" it shows over the done screen.
 */
export function RewardMoment(props: { profile: Profile }) {
  const location = useLocation();
  const data = useLiveQuery<Data | null>(async () => {
    const [d, t] = await Promise.all([readAchievements(props.profile), readTraining(props.profile.id)]);
    return { ...d, inSession: !!openSession(t), quest: questOf(t), together: await db.together_days.toArray() };
  }, null);
  // localStorage isn't reactive; bump this after writing to it.
  const [tick, setTick] = createSignal(0);

  const items = createMemo(() => {
    tick();
    const d = data();
    if (!d) return [];
    const seen = readSeen(props.profile.id);
    // First look on this phone: older history counts as already celebrated, so nothing floods in at once.
    if (seen === null) {
      markSeen(
        props.profile.id,
        unlocked(d.all).map((x) => x.id),
      );
      return [];
    }
    return fresh(d.all, seen);
  });
  /** Steps this phone hasn't celebrated. The first look, or a deleted workout, only moves the mark. */
  const newSteps = createMemo(() => {
    tick();
    const d = data();
    if (!d) return null;
    const seen = readStepsSeen(props.profile.id);
    if (seen === null || d.quest.steps < seen) markStepsSeen(props.profile.id, d.quest.steps);
    return seen !== null && d.quest.steps > seen ? { from: seen, to: d.quest.steps } : null;
  });
  const me = () => props.profile.user_id ?? "";
  const together = createMemo(() => {
    tick();
    const t = newTogether(data()?.together ?? [], seenIds(me()), new Date());
    return t && { ...t, line: t.names.length > 1 ? (t.today ? friends.togetherManyToday : friends.togetherManyYesterday) : t.today ? friends.togetherToday : friends.togetherYesterday };
  });
  const show = () => (items().length > 0 || newSteps() !== null || together() !== null) && !data()?.inSession && !location.pathname.startsWith("/setup");
  const rewards = () => [
    ...(newSteps() ? data()!.rewards.filter((r) => r.milestone_type === "steps" && !r.claimed_at && r.milestone_value > newSteps()!.from && r.milestone_value <= newSteps()!.to) : []),
    ...items().flatMap((x) => {
      const m = rewardMilestone(x);
      const r = m && data()?.rewards.find((r) => r.milestone_type === m.type && r.milestone_value === m.value && !r.claimed_at);
      return r ? [r] : [];
    }),
  ];
  const close = () => {
    markSeen(
      props.profile.id,
      items().map((x) => x.id),
    );
    if (together()) markFriendsSeen(me(), together()!.keys);
    if (data()) markStepsSeen(props.profile.id, data()!.quest.steps);
    setTick((n) => n + 1);
  };

  return (
    <Show when={show()}>
      <div class="modal modal-open" role="dialog" aria-modal="true" aria-label="Reward moment">
        <div class="modal-box reward-moment flex flex-col items-center gap-3 text-center">
          <Show
            when={newSteps()}
            fallback={
              <>
                <div class="reward-burst" aria-hidden="true">
                  <span class="text-6xl">{items().at(-1)?.icon ?? "🤝"}</span>
                </div>
                <h2 class="text-3xl font-bold">{items().length ? copy.momentHeading(items().length) : friends.togetherTitle}</h2>
              </>
            }
          >
            {(s) => (
              <>
                <h2 class="text-3xl font-bold">{stepOnPath(s().to) === PATH_STEPS ? quest.pathDone : quest.momentTitle(stepOnPath(s().to))}</h2>
                <Show when={newCrown(s().from, s().to)} fallback={<Road profile={props.profile} steps={s().to} at={stepOnPath(s().to)} />}>
                  {(stage) => (
                    <>
                      <Crowning profile={props.profile} stage={stage()} />
                      <a href={ISTIQAMAH_URL} target="_blank" rel="noreferrer" class="flex items-center gap-2 text-left text-sm">
                        <img src="/istiqamah.svg" alt="" class="size-8 shrink-0 rounded-lg" />
                        <span>
                          {istiqamah.crownLine} <strong class="underline">{istiqamah.name}</strong>.
                        </span>
                      </a>
                    </>
                  )}
                </Show>
                <Show when={data()?.quest.doubled}>
                  <p class="font-bold">{quest.welcomeBack}</p>
                </Show>
                <Show when={data()?.quest.win}>{(w) => <p class="text-xl font-bold">{quest.win(w())}</p>}</Show>
              </>
            )}
          </Show>
          <ul class="flex w-full flex-col gap-2">
            <Show when={together()}>
              {(t) => (
                <li class="rounded-box bg-base-200 flex items-center gap-3 p-3 text-left">
                  <span class="text-3xl" aria-hidden="true">
                    🤝
                  </span>
                  <span>
                    <strong class="block text-lg leading-tight">{friends.togetherWith(nameList(t().names))}</strong>
                    <span class="text-sm opacity-70">{t().line}</span>
                  </span>
                </li>
              )}
            </Show>
            <For each={items()}>
              {(x) => (
                <li class="rounded-box bg-base-200 flex items-center gap-3 p-3 text-left">
                  <span class="text-3xl" aria-hidden="true">
                    {x.icon}
                  </span>
                  <span>
                    <strong class="block text-lg leading-tight">{x.title}</strong>
                    <span class="text-sm opacity-70">{x.how}</span>
                  </span>
                </li>
              )}
            </For>
          </ul>
          <For each={rewards()}>
            {(r) => (
              <div class="alert alert-success alert-soft text-base-content flex w-full flex-col items-start text-left" aria-label="Your reward">
                <p class="text-sm">{copy.yourReward}</p>
                <p class="text-lg font-bold">{r.text}</p>
                <button type="button" class="btn btn-sm" onClick={() => void claimReward(r)}>
                  {copy.claim}
                </button>
              </div>
            )}
          </For>
          <button type="button" class="btn btn-primary btn-lg w-full" onClick={close}>
            {copy.nice}
          </button>
          <Show when={items().length > 0 || newSteps()}>
            <a href="/achievements" class="btn btn-ghost w-full" onClick={close}>
              {copy.seeAll}
            </a>
          </Show>
        </div>
      </div>
    </Show>
  );
}
