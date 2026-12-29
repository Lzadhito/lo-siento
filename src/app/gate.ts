export type GateInput = {
  /** Dexie hasn't answered yet. */
  loading: boolean;
  hasProfile: boolean;
  path: string;
  /** Back from Google, and Supabase is still reading the answer from the URL. */
  signingIn: boolean;
  /** This phone has an account whose data hasn't arrived, or a sign-in problem to show. */
  loginFirst: boolean;
  /** Data on this phone and in the account: /login asks which to use. */
  choosing: boolean;
  /** Opened from the home screen, so this person already chose the app. */
  installed: boolean;
};

/**
 * What the app shows for a path. No profile only means "new here" when no account is waiting for its data:
 * a returning person on a new phone (or a new address) goes to /login, which brings their data back. Someone new in a browser first sees what the app is (/welcome).
 */
export function gate(g: GateInput): { show: boolean; to?: string } {
  const at = (p: string) => g.path === p || g.path.startsWith(`${p}/`);
  if (g.loading) return { show: false };
  if (at("/login") || at("/welcome")) return { show: true };
  // Only from Home, so nobody is pulled out of a workout or a half-typed meal.
  if (g.choosing && g.path === "/") return { show: false, to: "/login" };
  if (g.hasProfile) return at("/setup") ? { show: true, to: "/" } : { show: true };
  // Don't navigate yet: that would wipe Google's answer from the URL.
  if (g.signingIn) return { show: false };
  if (at("/setup")) return { show: true };
  return { show: false, to: g.loginFirst ? "/login" : g.installed ? "/setup" : "/welcome" };
}
