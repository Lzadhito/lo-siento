import "cally";
import { useNavigate } from "@solidjs/router";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { findFocus } from "../../content";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { calendarMarks, sessionsOn, type DayMark } from "../../domain/week/calendar";
import { localDate } from "../../domain/week/week";
import { finishedSessions, readTraining, type Training } from "../session/history";
import { ClassDay } from "../classes/ClassDay";
import { countedWalks } from "../../domain/walk/walk";
import * as copy from "./copy";
import { WeekCount } from "./WeekCount";

type CallyDateElement = HTMLElement & { getDayParts?: (date: Date) => string; value: string };

/**
 * FB-023: the main widget on Home. A month calendar (daisyUI + Cally) that marks days with a finished
 * session or a class (with an icon, FB-026). Days that went by without a session get no mark (rule 3).
 * This week's day count sits below the month (FB-059, FB-100).
 */
export function CalendarCard(props: { profile: Profile }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const today = localDate(new Date());
  const [picked, setPicked] = createSignal(today);
  const finished = createMemo(() => (training() ? finishedSessions(training()!).map((s) => s.finished_at!) : []));
  const classes = () => training()?.classes ?? [];
  const walkDays = () => new Set(training() ? countedWalks(training()!.walks).map((w) => w.done_on) : []);
  const marks = createMemo(() => calendarMarks(finished(), [...classes().map((c) => c.done_on), ...walkDays()]));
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

  const navigate = useNavigate();
  const sessionsOf = (day: string) => (training() ? finishedSessions(training()!).filter((s) => localDate(s.finished_at!) === day) : []);
  /** FB-105: a day with one gym workout and nothing else opens it; with more, they are listed below the calendar. */
  const pick = (day: string) => {
    setPicked(day);
    const gym = sessionsOf(day);
    const others = [...classes(), ...(training()?.walks ?? [])].filter((c) => c.done_on === day);
    if (gym.length === 1 && others.length === 0) navigate(`/log/${gym[0]!.id}`);
  };
  const setCount = (id: string) => training()!.sets.filter((s) => s.session_id === id).length;

  const note = () => {
    const day = picked();
    const n = sessionsOn(finished(), day);
    if (n > 0) return copy.calendarDone(n);
    if (marks().get(day) === "class") return classes().some((c) => c.done_on === day) ? copy.calendarClass : copy.calendarWalk;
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
        onChange={(e: Event) => pick((e.currentTarget as CallyDateElement).value || today)}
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
        </p>
      </div>
      <Show when={sessionsOf(picked()).length > 0}>
        <ul class="mt-2 flex flex-col gap-2 px-2" aria-label="Workouts">
          <For each={sessionsOf(picked())}>
            {(s) => (
              <li>
                <a href={`/log/${s.id}`} class="btn w-full justify-between">
                  <span>{copy.sessionName({ template: s.template, focus: findFocus(s.focus)?.name ?? null })}</span>
                  <span class="font-normal opacity-70">{copy.setCount(setCount(s.id))} ›</span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
      <Show when={training()}>
        <ClassDay profile={props.profile} day={picked()} classes={classes()} walks={training()!.walks} />
      </Show>
      <WeekCount profile={props.profile} />
    </div>
  );
}
