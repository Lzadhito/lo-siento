import { useLiveQuery } from "../../data/useLiveQuery";
import { crownStage } from "../../domain/quest/crown";
import { questSteps } from "../../domain/quest/quest";
import { countedWorkouts, readTraining } from "../session/history";

/** The person's own crown (0 to 6), kept up to date from their workouts on this phone. */
export const useCrown = (profileId: string) => useLiveQuery(async () => crownStage(questSteps(countedWorkouts(await readTraining(profileId))).steps), 0);
