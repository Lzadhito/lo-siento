import { Show } from "solid-js";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { usedToday } from "../../domain/skill/skill";
import { toggleSkillUsed } from "./actions";
import * as copy from "./copy";
import { readSkill, type SkillData } from "./data";
import { CarryPicture } from "./SkillArt";
import { SkillProgressBar } from "./SkillProgressBar";

/** Home: the skill being trained, or the invitation to pick one. Once unlocked, one tap says it was used today. */
export function SkillCard(props: { profile: Profile }) {
  const data = useLiveQuery<SkillData | null>(() => readSkill(props.profile.id), null);
  return (
    <Show when={data()}>
      {(d) => (
        <Show
          when={d().active}
          fallback={
            <a href="/quest" class="card bg-base-100 flex-row items-center gap-3 p-4" aria-label="Skill quest">
              <CarryPicture avatar={props.profile.avatar} class="w-16 shrink-0" />
              <span>
                <strong class="block text-lg leading-tight">{copy.homeAsk}</strong>
                <span class="text-sm opacity-70">{copy.homeAskNote}</span>
              </span>
            </a>
          }
        >
          {(a) => (
            <div class="card bg-base-100 gap-2 p-4" aria-label="Skill quest">
              <a href="/quest" class="flex items-center gap-3">
                <CarryPicture avatar={props.profile.avatar} class="w-16 shrink-0" />
                <span class="min-w-0 flex-1">
                  <strong class="block text-lg leading-tight">{a().quest.name}</strong>
                  <Show
                    when={a().progress.next}
                    fallback={
                      <span class="text-sm opacity-70">
                        {a().row.used_days.length} {copy.daysUsed(a().row.used_days.length)}
                      </span>
                    }
                  >
                    {(next) => (
                      <>
                        <SkillProgressBar quest={a().quest} progress={a().progress} />
                        <span class="text-sm opacity-70">{copy.nextTest(next().left)}</span>
                      </>
                    )}
                  </Show>
                </span>
              </a>
              <Show when={a().progress.unlocked}>
                <button type="button" class={`btn w-full ${usedToday(a().row, new Date()) ? "btn-success" : "btn-primary"}`} onClick={() => void toggleSkillUsed(a().row)}>
                  {usedToday(a().row, new Date()) ? copy.usedIt : copy.useIt}
                </button>
              </Show>
            </div>
          )}
        </Show>
      )}
    </Show>
  );
}
