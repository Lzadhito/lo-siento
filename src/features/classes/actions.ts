import { create, softDelete, update } from "../../data/repo";
import type { ClassLog, Profile } from "../../data/types";
import { doneAt, type ClassEntry } from "../../domain/classes/classes";

/** Logs a class, or changes one. Works offline like every write (outbox). */
export function saveClass(profile: Profile, entry: ClassEntry, existing: ClassLog | null = null, now: Date | string = new Date()): Promise<ClassLog> {
  if (!existing) return create("class_logs", { ...entry, profile_id: profile.id, done_at: doneAt(entry.done_on, now), note: null });
  // The same day keeps its time, so its place next to gym sessions doesn't move.
  return update("class_logs", existing.id, { ...entry, done_at: entry.done_on === existing.done_on ? existing.done_at : doneAt(entry.done_on, now) });
}

export const removeClass = (c: ClassLog) => softDelete("class_logs", c.id);

/** The class logged last, to preselect its type next time. */
export const lastLogged = (classes: readonly ClassLog[]): ClassLog | null =>
  [...classes].sort((a, b) => a.created_at.localeCompare(b.created_at)).at(-1) ?? null;
