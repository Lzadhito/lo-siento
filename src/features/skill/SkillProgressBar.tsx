import { For } from "solid-js";
import type { SkillQuest } from "../../content/skill-quests";
import type { SkillProgress } from "../../domain/skill/skill";
import * as copy from "./copy";

/** The quest's steps as a bar, with a flag where each test is. A passed test's flag is gold. */
export function SkillProgressBar(props: { quest: SkillQuest; progress: SkillProgress }) {
  return (
    <div class="relative pt-4" role="img" aria-label={copy.stepsOf(props.progress.steps, props.quest.steps)}>
      <For each={props.quest.tests.map((t, i) => ({ at: t.at, i }))}>
        {(t) => (
          <span class="absolute top-0 -translate-x-full text-sm leading-none" style={{ left: `${(t.at / props.quest.steps) * 100}%`, opacity: t.i < props.progress.passed ? 1 : 0.35 }} aria-hidden="true">
            🚩
          </span>
        )}
      </For>
      <progress class="progress progress-primary block w-full" value={props.progress.steps} max={props.quest.steps} />
    </div>
  );
}
