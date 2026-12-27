import "cally";
import { createEffect, createMemo, createSignal, Show } from "solid-js";
import type { Profile, WeekPlan } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { calendarMarks, sessionsOn, type DayMark } from "../../domain/week/calendar";
import { localDate } from "../../domain/week/week";
import { finishedSessions, readTraining, type Training } from "../session/history";
import { ClassDay } from "../classes/ClassDay";
import { countedWalks } from "../../domain/walk/walk";
import * as copy from "./copy";
import { readWeekPlan } from "./weekPlan";
import { WeekPlanSection } from "./WeekPlanSection";

type CallyDateElement = HTMLElement & { getDayParts?: (date: Date) => string; value: string };

/**
 * FB-023: the main widget on Home. A month calendar (daisyUI + Cally) that marks days with a finished
 * session or a class (with an icon, FB-026) and the planned days still ahead. Days that went by without a session get no mark (rule 3).
 * The week plan sits below the month, since its days are the ones marked here (FB-059).
 */
export function CalendarCard(props: { profile: Profile }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const plan = useLiveQuery<WeekPlan | null>(() => readWeekPlan(props.profile), null);
  const today = localDate(new Date());
  const [picked, setPicked] = createSignal(today);
  const finished = createMemo(() => (training() ? finishedSessions(training()!).map((s) => s.finished_at!) : []));
  const classes = () => training()?.classes ?? [];
  const walkDays = () => new Set(training() ? countedWalks(training()!.walks).map((w) => w.done_on) : []);
  const marks = createMemo(() => calendarMarks(finished(), plan()?.days ?? [], new Date(), [...classes().map((c) => c.done_on), ...walkDays()]));
  // A class day is a done day with an icon on top.
  const partsOf = (m: Map<string, DayMark>, date: Date) => {
    const mark = m.get(date.toISOString().slice(0, 10));
    return mark === "class" ? "done class" : (mark ?? "");
  };
  let el: CallyDateElement | undefined;

  // Cally reads the marks through a function property; a new function makes it redraw.
  createEffect(marks, (m) => {
    if (el) el.getDayParts = (date: Date) => partsOf(m, date);
  });

  const note = () => {
    const day = picked();
    const n = sessionsOn(finished(), day);
    if (n > 0) return copy.calendarDone(n);
    if (marks().get(day) === "class") return classes().some((c) => c.done_on === day) ? copy.calendarClass : copy.calendarWalk;
    if (marks().get(day) === "planned") return copy.calendarPlanned;
    return day === today ? copy.calendarToday : "";
  };

  return (
    <div class="card bg-base-200 p-3" aria-label="Calendar">
      <calendar-date
        ref={(e: HTMLElement) => {
          el = e as CallyDateElement;
          el.getDayParts = (date: Date) => partsOf(marks(), date);
        }}
        class="cally lo-calendar w-full"
        value={today}
        today={today}
        first-day-of-week="1"
        locale="en-GB"
        onChange={(e: Event) => setPicked((e.currentTarget as CallyDateElement).value || today)}
      >
        <svg aria-label="Previous month" class="size-4 fill-current" slot="previous" viewBox="0 0 24 24">
          <path d="M15.75 19.5 8.25 12l7.5-7.5" fill="none" stroke="currentColor" stroke-width="2.5" />
        </svg>
        <svg aria-label="Next month" class="size-4 fill-current" slot="next" viewBox="0 0 24 24">
          <path d="m8.25 4.5 7.5 7.5-7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.5" />
        </svg>
        <calendar-month />
      </calendar-date>
      <div class="flex items-center justify-between gap-2 px-2 pt-1 text-sm">
        <p data-testid="calendar-note">{note()}</p>
        <p class="flex shrink-0 items-center gap-3 text-xs opacity-70" aria-hidden="true">
          <span class="flex items-center gap-1">
            <span class="inline-block size-3 rounded-full bg-success" /> {copy.calendarLegendDone}
          </span>
          <span class="flex items-center gap-1">
            <span class="inline-block size-3 rounded-full border-2 border-dashed border-current" /> {copy.calendarLegendPlanned}
          </span>
        </p>
      </div>
      <Show when={training()}>
        <ClassDay profile={props.profile} day={picked()} classes={classes()} walks={training()!.walks} />
      </Show>
      <WeekPlanSection profile={props.profile} />
    </div>
  );
}
