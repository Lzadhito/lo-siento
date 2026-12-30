import { createSignal, For, Show } from "solid-js";
import { PageTitle } from "../../app/PageTitle";
import { SKILL_QUESTS, SKILLS_LATER } from "../../content/skill-quests";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { usedToday } from "../../domain/skill/skill";
import { useProfile } from "../profile/profileStore";
import { passSkillTest, startQuest, stopSkillQuest, toggleSkillUsed } from "./actions";
import * as copy from "./copy";
import { readSkill, type ActiveSkill, type SkillData } from "./data";
import { CarryBadge, CarryPicture } from "./SkillArt";
import { SkillProgressBar } from "./SkillProgressBar";

/** /quest: pick a skill, follow it, pass its small tests, then count the days it is used (FB-088). */
export function SkillScreen() {
  const { profile } = useProfile();
  return <Show when={profile()}>{(p) => <SkillBody profile={p()} />}</Show>;
}

function SkillBody(props: { profile: Profile }) {
  const data = useLiveQuery<SkillData | null>(() => readSkill(props.profile.id), null);
  return (
    <section class="flex flex-col gap-4 p-4">
      <Show when={data()}>
        {(d) => (
          <Show when={d().active} fallback={<Picker profile={props.profile} />}>
            {(a) => <Quest profile={props.profile} active={a()} hurts={d().hurts} />}
          </Show>
        )}
      </Show>
    </section>
  );
}

function Picker(props: { profile: Profile }) {
  const quest = SKILL_QUESTS[0];
  return (
    <>
      <PageTitle>New quest</PageTitle>
      <h2 class="text-xl font-bold">{copy.pickTitle}</h2>
      <div class="grid grid-cols-2 gap-3">
        <div class="card tile-on items-center gap-1 p-3 text-center" aria-current="true">
          <CarryPicture avatar={props.profile.avatar} />
          <p class="font-bold leading-tight">{quest.name}</p>
          <p class="text-sm">{copy.startHere}</p>
        </div>
        <For each={SKILLS_LATER}>
          {(s) => (
            <div class="card bg-base-200 items-center justify-center gap-1 p-3 text-center opacity-60" aria-disabled="true">
              <p class="font-bold leading-tight">{s.name}</p>
              <p class="text-sm">{copy.later}</p>
            </div>
          )}
        </For>
      </div>
      <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => void startQuest(props.profile, quest)}>
        {copy.start}
      </button>
    </>
  );
}

function Quest(props: { profile: Profile; active: ActiveSkill; hurts: boolean }) {
  /** The test view is open. Passing or "Next time" closes it. */
  const [testing, setTesting] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  const ready = () => props.active.progress.next?.ready ?? false;
  const locked = () => (props.profile.is_pregnant_or_breastfeeding ? copy.notWhilePregnant : props.hurts ? copy.notToday : null);
  const pass = async () => {
    setBusy(true);
    try {
      await passSkillTest(props.active.quest, props.active.row);
      setTesting(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Show
      when={testing() && ready() && !locked() && props.active.progress.next}
      fallback={
        <>
          <PageTitle>{props.active.progress.unlocked ? copy.mySkill : "My quest"}</PageTitle>
          <Show
            when={props.active.progress.unlocked}
            fallback={
              <div class="card bg-base-200 items-center gap-3 p-4 text-center">
                <CarryPicture avatar={props.profile.avatar} class="w-32" />
                <h2 class="text-xl font-bold">{props.active.quest.name}</h2>
                <div class="w-full">
                  <SkillProgressBar quest={props.active.quest} progress={props.active.progress} />
                </div>
                <p class="font-bold">{copy.nextTest(props.active.progress.next!.left)}</p>
                <p class="text-sm opacity-70">{copy.testAsk(props.active.progress.next!.kg)}</p>
                <Show when={ready()}>
                  <Show when={!locked()} fallback={<p class="text-sm" role="status">{locked()}</p>}>
                    <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => setTesting(true)}>
                      {copy.tryTest}
                    </button>
                  </Show>
                </Show>
              </div>
            }
          >
            <div class="card bg-base-200 items-center gap-1 p-4 text-center">
              <CarryBadge avatar={props.profile.avatar} />
              <p class="font-bold">{props.active.quest.name}</p>
              <p class="font-display text-6xl leading-tight" data-testid="used-count">{props.active.row.used_days.length}</p>
              <p class="font-bold">{copy.daysUsed(props.active.row.used_days.length)}</p>
              <button type="button" class={`btn btn-lg mt-3 w-full ${usedToday(props.active.row, new Date()) ? "btn-success" : "btn-primary"}`} onClick={() => void toggleSkillUsed(props.active.row)}>
                {usedToday(props.active.row, new Date()) ? copy.usedIt : copy.useIt}
              </button>
            </div>
          </Show>
          <Show when={!props.active.progress.unlocked}>
            <button type="button" class="btn btn-ghost w-full" onClick={() => void stopSkillQuest(props.active.row)}>
              {copy.stopQuest}
            </button>
          </Show>
        </>
      }
    >
      {(next) => (
        <>
          <PageTitle>{copy.testTitle}</PageTitle>
          <div class="flex flex-col items-center gap-3 text-center">
            <CarryPicture avatar={props.profile.avatar} class="w-48" />
            <h2 class="text-2xl font-bold">{copy.testAsk(next().kg)}</h2>
            <p>{copy.testHow(next().kg)}</p>
            <button type="button" class="btn btn-primary btn-lg w-full" disabled={busy()} onClick={() => void pass()}>
              {copy.did}
            </button>
            <button type="button" class="btn btn-lg w-full" onClick={() => setTesting(false)}>
              {copy.nextTime}
            </button>
            <p class="text-sm font-bold">{copy.skipIfHurts}</p>
          </div>
        </>
      )}
    </Show>
  );
}
