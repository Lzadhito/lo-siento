import { create, list, update } from "../../data/repo";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { ProfileValues } from "./profileSchema";

/** There is one profile per phone. `loading` is true until Dexie has answered once. */
export function useProfile() {
  const rows = useLiveQuery<Profile[] | null>(() => list("profiles"), null);
  return {
    loading: () => rows() === null,
    profile: (): Profile | undefined => rows()?.[0],
  };
}

/** Creates the profile, or updates it when `id` is given. Nothing leaves the phone (user_id stays null until CP07). */
export function saveProfile(values: ProfileValues, id?: string): Promise<Profile> {
  if (id) return update("profiles", id, values);
  // New people share sessions with friends they accept (FB-057). Said here and not as a database default, so profiles
  // from before stay as they were.
  return create("profiles", { ...values, user_id: null, household_id: null, share_with_friends: true, share_classes_with_friends: true, share_progress: true });
}
