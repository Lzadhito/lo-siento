import type { Profile } from "../../data/types";
import type { CheckAnswers } from "../safety/PreSessionCheck";
import { supabase } from "../../data/supabase";
import { syncNow, syncState } from "../../data/syncRunner";
import { announceStart } from "../notify/push";
import { easeAfterBreak, startSession, savePain } from "./actions";
import { handAreas, kneeFromChip } from "../../domain/safety/safety";
import type { Template } from "../../domain/session/session";

/**
 * Starts a session from the Today page's quick check: the session row, today's knee answer, a sore back and a hurt hand.
 * The session screen reads knee mode, the hand and low energy back from these rows, so it only opens after they are saved.
 */
export async function beginSession(profile: Profile, template: Template, r: CheckAnswers, short: boolean, focus: string | null = null) {
  // Before the session row, so the loads are settled when the session opens (FB-017).
  await easeAfterBreak(profile, new Date().toISOString());
  const s = await startSession(profile, template, r.lowEnergy, short ? "short" : "full", focus);
  await savePain(profile, s.id, "knee", kneeFromChip(r.knee));
  if (r.back) await savePain(profile, s.id, "back", { score: 3 });
  for (const area of handAreas(r.hand ? "both" : "none")) await savePain(profile, s.id, area, { score: 3 });
  // FB-008: the server needs the session row first; the database decides if anyone is told.
  if (supabase && syncState().signedIn) void syncNow().then(() => announceStart(supabase!, s.id));
  return s;
}
