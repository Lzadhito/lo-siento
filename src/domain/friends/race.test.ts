import { describe, expect, test } from "vitest";
import { canRace, newResults, onRoad, raceKey, racesOn, racesToAnswer, racesWaiting, ROAD, stepGoal, type Race } from "./race";

const race = (id: string, over: Partial<Race> = {}): Race => ({ id, user_id: "bo", goal: 5, my_turn: false, started_on: "2026-12-28", mine: 1, theirs: 2, finished_on: null, result: null, ...over });
const friends = new Set(["bo", "cy"]);

describe("races (FB-083)", () => {
  const ask = race("ask", { my_turn: true, started_on: null });
  const waiting = race("waiting", { started_on: null });
  const done = race("done", { result: "both", finished_on: "2026-12-29" });
  const on = race("on");
  const all = [ask, waiting, done, on, race("gone", { user_id: "zed", my_turn: true })];

  test("each race is in one place, running ones first, and never with someone who isn't a friend", () => {
    expect(racesToAnswer(all, friends)).toEqual([ask]);
    expect(racesWaiting(all, friends)).toEqual([waiting]);
    expect(racesOn(all, friends)).toEqual([on, done]);
  });

  test("one open race per friend; a finished one can be raced again", () => {
    const people = [{ user_id: "bo" }, { user_id: "cy" }];
    expect(canRace(people, [on])).toEqual([{ user_id: "cy" }]);
    expect(canRace(people, [done])).toEqual(people);
  });

  test("another goal is news, a result shows once", () => {
    expect(raceKey(ask)).not.toBe(raceKey({ ...ask, goal: 3 }));
    expect(newResults(all, friends, [])).toEqual([done]);
    expect(newResults(all, friends, [raceKey(done)])).toEqual([]);
  });

  test("goals stay between 2 and 30", () => {
    expect([stepGoal(2, -1), stepGoal(5, 1), stepGoal(30, 1)]).toEqual([2, 6, 30]);
  });

  test("the road goes from the start to the castle, and further along is never back", () => {
    expect(onRoad(0)).toEqual(ROAD[0]);
    expect(onRoad(1)).toEqual(ROAD.at(-1));
    expect(onRoad(7)).toEqual(ROAD.at(-1));
    const ys = Array.from({ length: 21 }, (_, i) => onRoad(i / 20)[1]);
    expect(ys).toEqual([...ys].sort((a, b) => b - a));
  });
});
