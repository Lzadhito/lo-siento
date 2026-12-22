export type GateInput = {
  /** Dexie hasn't answered yet. */
  loading: boolean;
  hasProfile: boolean;
  path: string;
  /** Back from Google, and Supabase is still reading the answer from the URL. */
  signingIn: boolean;
  /** This phone has an account whose data hasn't arrived, or a sign-in problem to show. */
  loginFirst: boolean;
};

/**
 * What the app shows for a path. No profile only means "new here" when no account is waiting for its data:
 * a returning person on a new phone (or a new address) goes to /login, which brings their data back.
 */
export function gate(g: GateInput): { show: boolean; to?: string } {
  const at = (p: string) => g.path === p || g.path.startsWith(`${p}/`);
  if (g.loading) return { show: false };
  if (at("/login")) return { show: true };
  if (g.hasProfile) return at("/setup") ? { show: true, to: "/" } : { show: true };
  // Don't navigate yet: that would wipe Google's answer from the URL.
  if (g.signingIn) return { show: false };
  if (at("/setup")) return { show: true };
  return { show: false, to: g.loginFirst ? "/login" : "/setup" };
}
