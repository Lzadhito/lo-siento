import { For } from "solid-js";
import { mapWeeks, weekStreak } from "../../domain/consistency/consistency";
import * as copy from "./copy";
import type { Progress } from "./data";

const weekLabel = (monday: string) => new Date(`${monday}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** F20 on Profile: the map of complete weeks, the streak in weeks and the total. */
export function ConsistencyCard(props: { data: Progress }) {
  return (
    <div class="card bg-base-200 p-4" aria-label="Consistency">
      <p class="text-xl font-bold">{copy.totalSessions(props.data.sessions)}</p>
      <div class="mt-3 grid grid-cols-12 gap-1" role="list" aria-label="Recent weeks">
        <For each={mapWeeks(props.data.weeks, new Date())}>
          {(w) => (
            <div
              role="listitem"
              aria-label={`Week of ${weekLabel(w.week)}: ${w.count} sessions${w.complete ? ", complete" : ""}`}
              class={`week-chip h-6 rounded ${w.complete ? "week-chip-full bg-primary" : w.count > 0 ? "week-chip-part bg-primary/30" : "bg-base-300"}`}
            />
          )}
        </For>
      </div>
      <p class="mt-2 text-sm">{copy.streak(weekStreak(props.data.weeks))}</p>
    </div>
  );
}
