// Who is asking, for requests from Istiqamah (a separate Supabase project). Kept apart from Deno so it can be tested.

export type IstiqamahProject = { url: string; anonKey: string };

/** The live Istiqamah. Public values: the same ones ship inside its app. */
export const ISTIQAMAH: IstiqamahProject = {
  url: "https://mpisiqsvlxicfmwvffop.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1waXNpcXN2bHhpY2Ztd3ZmZm9wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyNzA5MTMsImV4cCI6MjA5Mzg0NjkxM30.iTwbWiInb7Rz1c9IBur3qioLQYyFIQ5nOvbT43SDQPI",
};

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

/** The first day to answer for: `since` when it's a real date, else the whole history (Istiqamah's first import). */
export function sinceDay(since: string | null): string {
  const valid = since !== null && /^\d{4}-\d{2}-\d{2}$/.test(since) && !Number.isNaN(Date.parse(since));
  return valid ? since : "1970-01-01";
}
