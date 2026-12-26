// F42 friends copy. Casual and short. Never judges, counts, ranks or mentions time away (CLAUDE.md rule 3).
export { POKE_LINES } from "../../../supabase/functions/_shared/push";

export const title = "Friends";
export const needsAccount = "Friends need an account. Sign in from Settings, then invite people you train with.";
export const notConfigured = "Friends aren't set up in this version, so everything stays on this phone.";
export const shareLabel = "Friends can see my sessions";
export const shareHelp =
  "Off by default. When on, friends see your name, the session and how many exercises and sets you did, and that you did a class or walk. Never weights, food, body numbers or photos. Turn it off any time and it's gone from their feed at their next sync.";
export const shareClassesLabel = "Include classes and walks";
export const askClasses = "Show friends your classes and walks too?";
export const askClassesHelp = "They only see \"Class\" or \"Walk\" and when.";
export const yes = "Yes";
export const noThanks = "No thanks";
export const privateNote = "Your sessions are private. Friends see nothing until you turn on sharing below.";
export const feedTitle = "From your friends";
export const feedEmpty = "Nothing new from friends yet.";
export const friendsTitle = "Your friends";
export const friendsEmpty = "No friends yet. Invite someone you'd like to train with.";
export const requestsTitle = "Friend requests";
export const pokesTitle = "Pokes for you";
export const highFivesTitle = "High fives for you";
export const highFive = "High five";
export const highFiveBack = "High five back";
export const gotHighFive = (name: string) => `${name} high fived you`;
export const sentHighFive = (name: string) => `Cheer sent to ${name}`;
export const clapped = (names: string) => `High five with ${names}!`;
export const clapDone = "Nice!";
export const finished = (name: string, what: string) => `${name} finished ${what}`;
export const seeRest = "More from your friends";
export const aFriend = "A friend";
export const cheersTitle = "Cheers for you";
export const inviteTitle = "Invite a friend";
export const inviteHelp = "Type their Google email. They see your request when they sign in. Nothing is shared until they accept.";
export const invitedTitle = "Invited";
export const invited = "Invite sent. They'll see it when they sign in.";
export const inviteError = "Couldn't send that invite. Check the email and try again.";
export const needsSignal = "Needs a connection. Try again when you have signal.";
export const poke = "Poke";
export const pokedToday = "Poked today";
export const unfriend = "Unfriend";
export const unfriendConfirm = "Tap again to unfriend";
export const cheers = ["👏", "💪", "🔥", "🙌"];
export const pokeFrom = (name: string, line: string) => `${name}: ${line}`;
export const ownerLimit = "Good to know: whoever runs the app's server can technically read all data. Sharing settings protect you from other people's apps, not from the server owner.";

// FB-053: progress on a profile.
export const progressTitle = "What friends see here";
export const shareProgressLabel = "Friends can see my progress";
export const shareProgressHelp = "Off by default. When on, friends who open your profile see how many workouts you've done and your lifting charts with weights. Never food, waist, soreness or pain.";
export const shareBodyLabel = "Body weight too";
export const shareBodyHelp = "Its own choice, also off by default.";
export const shareProgressOff = "Turn either one off any time. It's gone the next time they open your profile.";
export const friendNotShared = (name: string) => `${name} keeps their progress private.`;
export const friendGone = "This profile isn't available.";
export const friendOffline = "Couldn't load this profile. Try again when you have signal.";
export const friendNoLifts = "No lifting logged yet.";
export const friendWorkouts = (n: number) => (n === 1 ? "1 workout so far" : `${n} workouts so far`);
export const retry = "Try again";
