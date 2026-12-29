// Login copy. Short and casual; never raw error text (login-screen spec).
import type { SignInProblem } from "../../data/authReturn";

export const title = "Sign in";
export const body = "Keep your sessions, food and weight safe, and get them back on any phone.";
export const privateNote = "Your account is yours alone. Only friends you accept see your sessions.";
export const google = "Sign in with Google";
export const guest = "Use without an account";
export const notConfigured = "Accounts aren't set up in this version, so everything stays on this phone.";

export const problems: Record<SignInProblem, string> = {
  cancelled: "Sign-in didn't finish. Want to try again?",
  offline: "Signing in needs signal. The app works without it, so you can start now and sign in later.",
  other: "Something went wrong on our side. Give it another try in a bit.",
};

export const restoring = "Getting your stuff";
export const restoringBody = "Bringing back your profile, sessions and food.";
export const restoreFailed = "Couldn't get your data just now. It's safe in your account.";
export const restoreOffline = "No signal right now. Your data is safe in your account and comes back once you're online.";
export const retry = "Try again";
export const skip = "Skip for now";

/** The phone and the account both have data (openspec choose-saved-data). */
export const choice = {
  title: "Which one do you want?",
  body: "You have data in both places. Pick the one to keep.",
  account: { title: "In your account", use: "Use account data" },
  phone: { title: "On this phone", use: "Use phone data" },
  workouts: (n: number) => (n === 1 ? "workout" : "workouts"),
  foodDays: (n: number) => (n === 1 ? "food day" : "food days"),
  lastWorkout: (day: string | null) => (day ? `Last workout ${day}` : "No workouts yet"),
  /** `gone`: the set that isn't kept. */
  removes: (gone: { workouts: number; foodDays: number; weighIns: number }, from: "account" | "phone") => {
    const n = (count: number, one: string, many: string) => (count === 0 ? [] : [`${count} ${count === 1 ? one : many}`]);
    const parts = [...n(gone.workouts, "workout", "workouts"), ...n(gone.foodDays, "day of food", "days of food"), ...n(gone.weighIns, "weigh-in", "weigh-ins")];
    const what = parts.length === 0 ? "what's there" : parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
    return `This removes ${what} from ${from === "account" ? "your account, on every phone" : "this phone"}. It can't be undone.`;
  },
  confirm: "Yes, use this",
  back: "Go back",
  busy: "One moment",
  notNow: "Not now, sign out",
  failed: "Couldn't do that just now. Nothing changed. Check your signal and try again.",
};

export const deleteTitle = "Delete my account";
export const deleteBody = "Removes your profile, sessions, food, weight, photos and friends from the server and from this phone. It can't be undone. Want a copy? Download your data first.";
export const deleteConfirm = "Yes, delete everything";
export const deleteCancel = "Keep my account";
export const deleting = "Deleting";
export const deleteFailed = "Couldn't delete it just now. Check your signal and try again.";
