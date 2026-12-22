// Login copy. Short and casual; never raw error text (login-screen spec).
import type { SignInProblem } from "../../data/authReturn";

export const title = "Sign in";
export const body = "Keep your sessions, food and weight safe, and get them back on any phone.";
export const privateNote = "Your account is yours alone. Friends see nothing until you turn on sharing.";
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

export const deleteTitle = "Delete my account";
export const deleteBody = "Removes your profile, sessions, food, weight, photos and friends from the server and from this phone. It can't be undone. Want a copy? Download your data first.";
export const deleteConfirm = "Yes, delete everything";
export const deleteCancel = "Keep my account";
export const deleting = "Deleting";
export const deleteFailed = "Couldn't delete it just now. Check your signal and try again.";
