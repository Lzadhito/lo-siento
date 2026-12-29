// Who is asking, for requests from Istiqamah (a separate Supabase project). Kept apart from Deno so it can be tested.

export type IstiqamahProject = { url: string; anonKey: string };

type Identity = { provider?: string; identity_data?: { email?: unknown; email_verified?: unknown } };

/**
 * The Google email of the signed-in Istiqamah user, or null when the token isn't valid there. Only an email that
 * Google verified counts, because it decides whose workouts are returned. Throws when Istiqamah can't be reached.
 */
export async function istiqamahEmail(project: IstiqamahProject, authorization: string | null, get: typeof fetch = fetch): Promise<string | null> {
  if (!authorization?.startsWith("Bearer ")) return null;
  const res = await get(`${project.url}/auth/v1/user`, { headers: { apikey: project.anonKey, Authorization: authorization } });
  if (res.status === 401 || res.status === 403) return null;
  if (!res.ok) throw new Error(`Istiqamah answered ${res.status}`);
  const user = (await res.json()) as { identities?: Identity[] };
  const google = user.identities?.find((i) => i.provider === "google")?.identity_data;
  return google?.email_verified === true && typeof google.email === "string" ? google.email.toLowerCase() : null;
}

const DAY = 24 * 60 * 60 * 1000;
const MAX_DAYS = 31;

/** The first day to answer for: `since` when it's a real date in the last month, else a month ago. */
export function sinceDay(since: string | null, now = Date.now()): string {
  const oldest = new Date(now - MAX_DAYS * DAY).toISOString().slice(0, 10);
  const valid = since !== null && /^\d{4}-\d{2}-\d{2}$/.test(since) && !Number.isNaN(Date.parse(since));
  return valid && since > oldest ? since : oldest;
}
