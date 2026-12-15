// Partner and account copy (cp07). Privacy is explained plainly (ARCHITECTURE.md "Limit to understand").

export const shareLabel = "Share my progress with my partner";
export const shareHelp = "Off by default. When on, your partner sees your sessions. Food, weight and body numbers are included in what's shared. Turn it off any time and it's removed from their phone at their next sync.";
export const ownerLimit = "Good to know: whoever runs the app's server can technically read all data. Sharing settings protect you from your partner's app, not from the server owner.";
export const notConfigured = "Sync isn't set up in this version, so everything stays on this phone.";
export const signedOutHelp = "Sign in to back up your data and, if you both want, share progress with your partner.";
export const unsentWarning = (n: number) => `${n} changes haven't been sent yet. Signing out now would delete them from this phone.`;
export const noPartner = "No partner sharing yet.";
export const partnerHidden = (name: string) => `${name} keeps their progress private. That's fine.`;
export const partnerWeek = (name: string, n: number) => `${name}: ${n} ${n === 1 ? "session" : "sessions"} this week`;
export const unsureLabel = "I'm unsure about this one";
export const unsureHelp = "Your partner will see this question and can reply.";
export const cheers = ["👏", "💪", "🔥", "🙌"];
