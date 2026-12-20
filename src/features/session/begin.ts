import type { Profile } from "../../data/types";
import type { CheckResult } from "../safety/PreSessionCheck";
import { supabase } from "../../data/supabase";
import { syncNow, syncState } from "../../data/syncRunner";
import { announceStart } from "../notify/push";
import { startSession, savePain } from "./actions";
import { handAreas } from "../../domain/safety/safety";
import type { Template } from "../../domain/session/session";

/**
 * Starts a session from the Today page's quick check: the session row, today's knee answer, a sore back and a hurt hand.
 * The session screen reads knee mode, the hand and low energy back from these rows, so it only opens after they are saved.
 */
export async function beginSession(profile: Profile, template: Template, r: CheckResult, short: boolean, focus: string | null = null) {
  const s = await startSession(profile, template, r.lowEnergy, short ? "short" : "full", focus);
  await savePain(profile, s.id, "knee", r.knee);
  if (r.back) await savePain(profile, s.id, "back", { score: 3 });
  for (const area of handAreas(r.hand)) await savePain(profile, s.id, area, { score: 3 });
  // FB-008: the server needs the session row first; the database decides if anyone is told.
  if (supabase && syncState().signedIn) void syncNow().then(() => announceStart(supabase!, s.id));
  return s;
}
