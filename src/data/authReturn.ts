// How Google sign-in came back. Read once, before the Supabase client (which cleans the URL) or the router run.

export type SignInProblem = "cancelled" | "offline" | "other";

/** Supabase puts the answer in the query, the hash, or both. Raw error text is never kept, so it can't be shown. */
export function parseAuthReturn(url: { search: string; hash: string }): { returning: boolean; problem: SignInProblem | null } {
  const query = new URLSearchParams(url.search);
  const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
  const get = (k: string) => query.get(k) ?? hash.get(k);
  const error = get("error");
  if (error) return { returning: true, problem: error === "access_denied" ? "cancelled" : error === "offline" ? "offline" : "other" };
  return { returning: get("access_token") !== null || get("code") !== null, problem: null };
}

const atOpen = parseAuthReturn(globalThis.location ?? { search: "", hash: "" });

/** The page was opened by coming back from Google, so the session may still be on its way. */
export const cameBackFromGoogle = atOpen.returning && atOpen.problem === null;

let problem = atOpen.problem;
export const signInProblem = () => problem;
/** The login screen shows the problem once. */
export function takeSignInProblem(): SignInProblem | null {
  const p = problem;
  problem = null;
  return p;
}

const STARTED_KEY = "lo-siento:sign-in-started";
/** Set when leaving for Google. Still there and not signed in means the person came back without finishing. */
export const markSignInStarted = () => sessionStorage.setItem(STARTED_KEY, "1");
export const signInStarted = () => sessionStorage.getItem(STARTED_KEY) === "1";
export const clearSignInStarted = () => sessionStorage.removeItem(STARTED_KEY);
