import { createSignal, For, Show } from "solid-js";
import { useLiveQuery } from "../../data/useLiveQuery";
import { EMBLEMS } from "../../domain/shields/shields";
import { readTraining } from "../session/history";
import * as copy from "./copy";
import { earnedShields, hasShields, type Earned } from "./data";
import { EarnedShield } from "./EarnedShield";
import { Shield } from "./Shield";

/** FB-090: eight emblems in their fixed order. Each holds the latest shield that came to it; the rest are shapes. */
export function ShieldShelf(props: { profileId: string }) {
  const data = useLiveQuery<{ show: boolean; earned: Earned[] }>(
    async () => {
      const t = await readTraining(props.profileId);
      return { show: hasShields(t), earned: earnedShields(t) };
    },
    { show: false, earned: [] },
  );
  const [tapped, setTapped] = createSignal<number | null>(null);
  const slots = () => EMBLEMS.map((emblem) => ({ emblem, shield: data().earned.filter((e) => e.emblem === emblem).at(-1) }));
  /** The tapped shield, or the latest one. */
  const open = () => data().earned.find((e) => e.n === tapped()) ?? data().earned.at(-1);
  return (
    <Show when={data().show}>
      <div class="card bg-base-200 gap-3 p-4" aria-label={copy.heading}>
        <h2 class="text-lg font-bold">{copy.heading}</h2>
        <ul class="grid grid-cols-4 gap-2">
          <For each={slots()}>
            {(s) => (
              <li>
                <Show when={s.shield} fallback={<Shield emblem={s.emblem} ahead small width={64} label={`${s.emblem} shield, ahead`} />}>
                  {(e) => (
                    <button type="button" class="block min-h-12 w-full" aria-pressed={open()?.n === e().n ? "true" : "false"} onClick={() => setTapped(e().n)}>
                      <EarnedShield shield={e()} width={64} small />
                    </button>
                  )}
                </Show>
              </li>
            )}
          </For>
        </ul>
        <Show when={open()}>
          {(e) => (
            <div class="rounded-box bg-base-100 flex items-center gap-3 p-3" data-testid="shield-detail">
              <div class="shrink-0">
                <EarnedShield shield={e()} width={80} />
              </div>
              <div>
                <p class="text-lg font-bold">{copy.title(e().n)}</p>
                <p class="text-sm font-bold">{e().def.name}</p>
                <p class="text-sm">{copy.range(e().from, e().at)}</p>
                <p class="text-sm">
                  {copy.workouts(e().workouts)}, {copy.sets(e().sets)}
                </p>
              </div>
            </div>
          )}
        </Show>
        <Show when={data().earned.length > 1}>
          <p class="text-center text-xs opacity-70">{copy.tapHint}</p>
        </Show>
      </div>
    </Show>
  );
}
