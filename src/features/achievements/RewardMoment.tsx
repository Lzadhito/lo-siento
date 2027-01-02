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
import { findFocus } from "../../content";
import { weeks } from "../../domain/consistency/consistency";
import { SaveProgressCard } from "../onboarding/SaveProgressCard";
import { levelUp, sessionName, shareText } from "../progress/copy";
import { newLevels, type GroupStrength } from "../progress/strength";
import { backHome, share, tuneNext } from "../session/copy";
import { IstiqamahCard } from "../session/IstiqamahCard";
import { countedWorkouts, finishedSessions, openSession, readTraining, type Training } from "../session/history";
import { newCrown, toNextCrown } from "../../domain/quest/crown";
import * as quest from "../quest/copy";
import { ISTIQAMAH_URL, istiqamah } from "../istiqamah/links";
import { questOf, type Quest } from "../quest/data";
import { nextTreat } from "../quest/NextStop";
import { markShieldsSeen, markStepsSeen, readShieldsSeen, readStepsSeen } from "../quest/seen";
import * as shieldCopy from "../shields/copy";
import { shieldNews, type ShieldNews } from "../shields/data";
import { EarnedShield } from "../shields/EarnedShield";
import { Shield } from "../shields/Shield";
import * as copy from "./copy";
import { FinishMoment } from "./FinishMoment";
import { readAchievements, type AchievementsData } from "./data";
import { findSkillQuest } from "../../content/skill-quests";
import * as skill from "../skill/copy";
import { CarryBadge } from "../skill/SkillArt";
import { activeSkill, skillRows, type ActiveSkill } from "../skill/data";
import { markSeen, readSeen } from "./seen";
import { BackClose } from "../../app/backClose";

/** The gym session that was just finished: what it raised, and what Share says. */
type LastSession = { levels: GroupStrength[]; share: string };
type Data = AchievementsData & { inSession: boolean; quest: Quest; week: number; together: TogetherDay[]; session: LastSession | null; skill: ActiveSkill | null; shields: ShieldNews };

function lastSession(t: Training): LastSession | null {
  const s = finishedSessions(t).at(-1);
  if (!s) return null;
  const sets = t.sets.filter((x) => x.session_id === s.id);
  const name = sessionName({ template: s.template, focus: findFocus(s.focus)?.name ?? null });
  return { levels: newLevels(t, s.id), share: shareText(name, new Set(sets.map((x) => x.exercise_id)).size, sets.length) };
}

/**
 * cp11 reward moment: a short celebration after every workout (FB-048: the step, one true win) and when something new
 * unlocks or a friend trained the same day (FB-049), all in one dialog. A workout gets the whole screen (FB-080). Waits until no session is open,
 * so it never interrupts sets; right after "Finish session" it shows over the done screen.
 */
export function RewardMoment(props: { profile: Profile }) {
  const location = useLocation();
  const data = useLiveQuery<Data | null>(async () => {
    const [d, t, rows] = await Promise.all([readAchievements(props.profile), readTraining(props.profile.id), skillRows(props.profile.id)]);
    return { ...d, skill: activeSkill(rows, t), inSession: !!openSession(t), quest: questOf(t), week: weeks(countedWorkouts(t), props.profile.sessions_per_week, new Date()).at(-1)?.count ?? 0, session: lastSession(t), shields: shieldNews(t), together: await db.together_days.toArray() };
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
  /** FB-090: a shield finished since this phone last looked. The first look, or an undone workout, only moves the mark. */
  const newShield = createMemo(() => {
    tick();
    const d = data();
    if (!d) return null;
    const count = d.shields.earned.length;
    const seen = readShieldsSeen(props.profile.id);
    if (seen === null || count < seen) markShieldsSeen(props.profile.id, count);
    return seen !== null && count > seen ? d.shields.earned.at(-1)! : null;
  });
  const me = () => props.profile.user_id ?? "";
  const together = createMemo(() => {
    tick();
    const t = newTogether(data()?.together ?? [], seenIds(me()), new Date());
    return t && { ...t, line: t.names.length > 1 ? (t.today ? friends.togetherManyToday : friends.togetherManyYesterday) : t.today ? friends.togetherToday : friends.togetherYesterday };
  });
  const show = () => (items().length > 0 || newSteps() !== null || together() !== null || newShield() !== null) && !data()?.inSession && !location.pathname.startsWith("/setup");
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
    if (data()) markShieldsSeen(props.profile.id, data()!.shields.earned.length);
    setTick((n) => n + 1);
  };

  /** Right after "Finish session" the questions wait on the screen below; everywhere else there is nothing behind it. */
  const afterSession = () => location.pathname.startsWith("/session");
  /** The closest thing ahead: their own treat, else the next crown or stop, whichever is nearer. */
  const next = () => {
    const q = data()!.quest;
    const treat = nextTreat(q.steps, data()!.rewards);
    if (treat) return quest.toReward(treat.left, treat.text!);
    const stop = q.path.next - q.path.at;
    const crown = toNextCrown(q.steps);
    return crown !== null && crown <= stop ? quest.toCrown(crown) : quest.toStop(stop);
  };

  /** FB-088: the skill just unlocked gets its badge and its own words. */
  const skillUnlocked = () => items().find((x) => x.group === "skills");

  /** Everything new besides the step, as short rows, then their own treats. */
  const news = () => (
    <>
      <ul class="flex w-full flex-col gap-2">
        {/* FB-090: the part this workout painted. A finished shield takes the whole screen instead, unless a crown has it. */}
        <Show when={newSteps() && afterSession() && (!newShield() || newCrown(newSteps()!.from, newSteps()!.to) !== null) && data()?.shields.latest}>
          {(s) => (
            <li class="rounded-box bg-base-200 flex items-center gap-3 p-3 text-left">
              <div class="shrink-0">
                <Shield parts={s().def.parts} painted={s().painted} width={56} label={shieldCopy.painted(s().def.name, s().painted.filter(Boolean).length, s().painted.length)} />
              </div>
              <strong class="text-lg leading-tight">
                {newShield() ? shieldCopy.yours(newShield()!.n) : shieldCopy.painted(s().def.name, s().painted.filter(Boolean).length, s().painted.length)}
              </strong>
            </li>
          )}
        </Show>
        <Show when={together()}>{(t) => <Row icon="🤝" title={friends.togetherWith(nameList(t().names))} line={t().line} />}</Show>
        <For each={newSteps() && afterSession() ? (data()?.session?.levels ?? []) : []}>
          {(g) => <Row icon="💪" title={levelUp(g.name, g.best.now.level)} line={g.best.exercise.name} />}
        </For>
        <For each={items().filter((x) => x.group !== "skills" || newSteps())}>{(x) => <Row icon={x.icon} title={x.title} line={x.how} />}</For>
        <Show when={newSteps() && data()?.skill?.progress.unlocked === false && data()!.skill}>
          {(a) => <Row icon="🚩" title={a().quest.name} line={a().progress.next!.ready ? skill.nextTest(0) : skill.stepsOf(a().progress.steps, a().quest.steps)} />}
        </Show>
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
      <Show when={newSteps() && newCrown(newSteps()!.from, newSteps()!.to)}>
        <a href={ISTIQAMAH_URL} target="_blank" rel="noreferrer" class="flex items-center gap-2 text-left text-sm">
          <img src="/istiqamah.svg" alt="" class="size-8 shrink-0 rounded-lg" />
          <span>
            {istiqamah.crownLine} <strong class="underline">{istiqamah.name}</strong>.
          </span>
        </a>
      </Show>
    </>
  );
  const seeAll = () => (
    <a href="/achievements" class="btn btn-ghost w-full" onClick={close}>
      {copy.seeAll}
    </a>
  );
  const niceButton = () => (
    <button type="button" class="btn btn-primary btn-lg w-full" onClick={close}>
      {copy.nice}
    </button>
  );
  const shareSession = async () => {
    if (navigator.share) await navigator.share({ text: data()!.session!.share }).catch(() => undefined);
  };

  return (
    <Show when={show()}>
      <div class="modal modal-open" role="dialog" aria-modal="true" aria-label="Reward moment">
        <BackClose onClose={close} />
        <Show
          when={newSteps()}
          fallback={
            <div class="modal-box reward-moment flex flex-col items-center gap-3 text-center">
              <Show
                when={skillUnlocked()}
                fallback={
                  <Show
                    when={!items().length && newShield()}
                    fallback={
                      <div class="reward-burst" aria-hidden="true">
                        <span class="text-6xl">{items().at(-1)?.icon ?? "🤝"}</span>
                      </div>
                    }
                  >
                    {(e) => <EarnedShield shield={e()} width={160} />}
                  </Show>
                }
              >
                <CarryBadge avatar={props.profile.avatar} />
              </Show>
              <h2 class="text-3xl font-bold">
                {skillUnlocked() ? findSkillQuest("carry-child")!.done : items().length ? copy.momentHeading(items().length) : newShield() ? shieldCopy.yours(newShield()!.n) : friends.togetherTitle}
              </h2>
              <Show when={items().length > 0 && newShield()}>
                {(e) => (
                  <>
                    <EarnedShield shield={e()} width={110} />
                    <p class="font-bold">{shieldCopy.yours(e().n)}</p>
                  </>
                )}
              </Show>
              {news()}
              {niceButton()}
              <Show when={items().length > 0}>{seeAll()}</Show>
            </div>
          }
        >
          {(s) => (
            <FinishMoment
              profile={props.profile}
              from={s().from}
              to={s().to}
              win={data()?.quest.win ?? null}
              doubled={data()?.quest.doubled ?? false}
              treat={rewards().length > 0}
              shield={newShield()}
              week={{ count: data()?.week ?? 0, target: props.profile.sessions_per_week }}
              next={next()}
              buttons={
                <Show
                  when={afterSession()}
                  fallback={
                    <>
                      {niceButton()}
                      {seeAll()}
                    </>
                  }
                >
                  <a href="/" class="btn btn-primary btn-lg w-full" onClick={close}>
                    {backHome}
                  </a>
                  <div class="flex gap-2">
                    <button type="button" class="btn btn-ghost flex-1" onClick={close}>
                      {tuneNext}
                    </button>
                    <Show when={props.profile.share_button}>
                      <button type="button" class="btn btn-ghost flex-1" onClick={() => void shareSession()}>
                        {share}
                      </button>
                    </Show>
                  </div>
                  <SaveProgressCard />
                  <IstiqamahCard profileId={props.profile.id} />
                </Show>
              }
            >
              {news()}
            </FinishMoment>
          )}
        </Show>
      </div>
    </Show>
  );
}

function Row(props: { icon: string; title: string; line: string }) {
  return (
    <li class="rounded-box bg-base-200 flex items-center gap-3 p-3 text-left">
      <span class="text-3xl" aria-hidden="true">
        {props.icon}
      </span>
      <span>
        <strong class="block text-lg leading-tight">{props.title}</strong>
        <span class="text-sm opacity-70">{props.line}</span>
      </span>
    </li>
  );
}
