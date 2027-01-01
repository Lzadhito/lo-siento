import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { alertWalk } from "../walk/timer";
import { canAskAway, cheer, clearAlerts, setAlerts, setAlertsOn, setSoundMuted, soundMuted, unlockSound } from "./alerts";

/** FB-070. The audio clock below follows the fake timers, unless a test holds it still. */
let chimes: { at: number; stopped: boolean }[] = [];
let held: number | null = null;
class FakeAudio {
  state = "running";
  destination = {};
  get currentTime() {
    return held ?? Date.now() / 1000;
  }
  resume = async () => {};
  suspend = async () => {};
  createGain = () => ({ gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (x: unknown) => x });
  createOscillator = () => {
    const c = { at: 0, stopped: false };
    chimes.push(c);
    return { frequency: {}, connect: (x: unknown) => x, start: (at: number) => (c.at = at), stop: (at?: number) => at === undefined && (c.stopped = true) };
  };
}
const vibrate = vi.fn();
const showNotification = vi.fn(async () => {});
const release = vi.fn(async () => {});
const request = vi.fn(async () => ({ released: false, release }));
let shown = "visible";
/** When a chime starts, in seconds from t0; three notes make one chime. */
const played: { muted: boolean }[] = [];
class FakeElement {
  muted = false;
  paused = true;
  currentTime = 0;
  play = async () => {
    this.paused = false;
    played.push({ muted: this.muted });
  };
  pause = () => void (this.paused = true);
}
/** Times the alarm was heard; the muted play that unlocks it doesn't count. */
const alarms = () => played.filter((p) => !p.muted).length;
const t0 = Date.parse("2026-12-28T10:00:00Z");
const starts = () => chimes.filter((c, i) => i % 3 === 0 && !c.stopped).map((c) => Math.round(c.at - t0 / 1000));
const moment = (s: number) => ({ at: t0 + s * 1000, title: "Rest is over", url: "/session" });
const show = (state: string) => {
  shown = state;
  document.dispatchEvent(new Event("visibilitychange"));
};

beforeEach(() => {
  vi.useFakeTimers({ now: t0 });
  localStorage.clear();
  chimes = [];
  held = null;
  shown = "visible";
  vi.clearAllMocks();
  played.length = 0;
  vi.stubGlobal("AudioContext", FakeAudio);
  vi.stubGlobal("Audio", FakeElement);
  URL.createObjectURL = () => "blob:alarm";
  vi.stubGlobal("Notification", { permission: "granted" });
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => shown });
  for (const [k, value] of Object.entries({ vibrate, wakeLock: { request }, serviceWorker: { ready: Promise.resolve({ showNotification, getNotifications: async () => [] }) } }))
    Object.defineProperty(navigator, k, { configurable: true, value });
  unlockSound();
});
afterEach(() => {
  clearAlerts("rest");
  clearAlerts("walk");
  vi.useRealTimers();
  vi.unstubAllGlobals();
  for (const k of ["vibrate", "wakeLock", "serviceWorker"]) Reflect.deleteProperty(navigator, k);
  Reflect.deleteProperty(document, "visibilityState");
});

describe("a rest that ends", () => {
  test("on screen: chime and vibration at 60 s, no notification, screen kept on until then", async () => {
    setAlerts("rest", [moment(60)], true);
    expect(starts()).toEqual([60]);
    await vi.advanceTimersByTimeAsync(59_000);
    expect(vibrate).not.toHaveBeenCalled();
    expect(release).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    expect(vibrate).toHaveBeenCalledTimes(1);
    expect(showNotification).not.toHaveBeenCalled();
    expect(request).toHaveBeenCalledTimes(1);
    expect(release).toHaveBeenCalledTimes(1);
    // On screen the person's music keeps playing.
    expect(alarms()).toBe(0);
  });

  test("skipped: nothing rings", async () => {
    setAlerts("rest", [moment(60)], true);
    clearAlerts("rest");
    await vi.advanceTimersByTimeAsync(61_000);
    expect(starts()).toEqual([]);
    expect(vibrate).not.toHaveBeenCalled();
  });

  test("a new rest replaces the old one", async () => {
    setAlerts("rest", [moment(60)]);
    setAlerts("rest", [moment(90)]);
    await vi.advanceTimersByTimeAsync(90_000);
    expect(starts()).toEqual([90]);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  test("off screen: the beep plays and a notification buzzes", async () => {
    setAlerts("rest", [moment(60)]);
    show("hidden");
    await vi.advanceTimersByTimeAsync(60_000);
    expect(alarms()).toBe(1);
    expect(starts()).toEqual([]);
    expect(vibrate).not.toHaveBeenCalled();
    expect(showNotification).toHaveBeenCalledWith("Rest is over", expect.objectContaining({ tag: "timer-rest", requireInteraction: true, data: { url: "/session", stay: true } }));
  });

  test("the phone slept past the end: silent when the person comes back", async () => {
    setAlerts("rest", [moment(60)]);
    shown = "hidden";
    vi.setSystemTime(t0 + 200_000);
    show("visible");
    await vi.advanceTimersByTimeAsync(60_000);
    expect(starts()).toEqual([]);
    expect(vibrate).not.toHaveBeenCalled();
  });

  test("the audio clock stood still: the chime plays now, once", async () => {
    held = t0 / 1000;
    setAlerts("rest", [moment(60)]);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(starts()).toEqual([0]);
  });
});

test("the start of a move is one short beep, and silent off screen (FB-074)", async () => {
  setAlerts("work", [{ ...moment(5), soft: true }, moment(35)]);
  expect(chimes.map((c) => Math.round(c.at - t0 / 1000))).toEqual([5, 35, 35, 35]);
  await vi.advanceTimersByTimeAsync(5_000);
  expect(vibrate).toHaveBeenCalledWith([200]);
  clearAlerts("work");
  setAlerts("work", [{ ...moment(10), soft: true }]);
  show("hidden");
  await vi.advanceTimersByTimeAsync(5_000);
  expect(alarms()).toBe(0);
  expect(showNotification).not.toHaveBeenCalled();
});

test("a walk rings when each part is over", () => {
  alertWalk({ startedAt: new Date(t0).toISOString(), plan: 20, move: "walk" });
  expect(starts()).toEqual([5 * 60, 15 * 60, 20 * 60]);
});

test("a walk picked up after a reload rings only for what is left", () => {
  alertWalk({ startedAt: new Date(t0 - 6 * 60_000).toISOString(), plan: 20, move: "walk" });
  expect(starts()).toEqual([9 * 60, 14 * 60]);
});

test("turned off in Settings: silent, and it doesn't ask about notifications", async () => {
  vi.stubGlobal("Notification", { permission: "default" });
  expect(canAskAway()).toBe(true);
  setAlertsOn(false);
  setAlerts("rest", [moment(60)], true);
  await vi.advanceTimersByTimeAsync(60_000);
  expect(starts()).toEqual([]);
  expect(vibrate).not.toHaveBeenCalled();
  expect(request).not.toHaveBeenCalled();
  expect(canAskAway()).toBe(false);
});

describe("the finish moment (FB-080)", () => {
  test("plays and vibrates at once, and not when the switch is off", () => {
    cheer("treat");
    expect(chimes).toHaveLength(4);
    expect(vibrate).toHaveBeenCalledTimes(1);
    setAlertsOn(false);
    cheer("crown");
    expect(chimes).toHaveLength(4);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });
});

describe("mute the timer sound (FB-094)", () => {
  test("muting stops the chime that is already booked, and vibration still comes", async () => {
    setAlerts("rest", [moment(60)], true);
    expect(starts()).toEqual([60]);
    setSoundMuted(true);
    expect(soundMuted()).toBe(true);
    expect(starts()).toEqual([]);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(alarms()).toBe(0);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  test("off screen while muted: no beep, the notification still buzzes", async () => {
    show("hidden");
    setSoundMuted(true);
    setAlerts("rest", [moment(60)], true);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(alarms()).toBe(0);
    expect(showNotification).toHaveBeenCalledTimes(1);
  });

  test("unmuting books the chime again for the time still to come", () => {
    setSoundMuted(true);
    setAlerts("rest", [moment(60)], true);
    expect(starts()).toEqual([]);
    setSoundMuted(false);
    expect(soundMuted()).toBe(false);
    expect(starts()).toEqual([60]);
  });
});
