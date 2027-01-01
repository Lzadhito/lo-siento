// FB-070: a chime and a vibration when a timer is up. Everything happens on this phone, so it works without signal.
//
// - Sound on screen: Web Audio, booked ahead on the audio clock. It plays over the person's music.
// - Sound off screen: one short beep (alarm.ts). Whatever else is playing dips for it and carries on.
// - Vibration: only allowed while the app is on screen. Behind another app or a locked screen, a notification takes
//   over (the phone vibrates for it), if the person allowed those.
// Android may still pause the whole browser in the background; nothing in a web app can prevent that.

export type Moment = {
  at: number;
  title: string;
  body?: string;
  url: string;
  /** FB-074: the start of a move, not an end. One short beep and buzz, and nothing off screen. */
  soft?: boolean;
};

import { ringAlarm, stopAlarm, unlockAlarm } from "./alarm";

const KEY = "side-quest:timer-alerts";
const ASKED_KEY = "side-quest:timer-alerts-asked";
const MUTE_KEY = "side-quest:timer-sound-muted";
const VIBRATION = [300, 150, 300, 150, 500];
/** Seconds after the start of the chime, and the pitch. */
const NOTES = [
  [0, 880],
  [0.22, 880],
  [0.44, 1318.5],
] as const;
const SOFT_VIBRATION = [200];
const SOFT_NOTES = [[0, 1318.5]] as const;
/** A page that slept through the end shouldn't ring when the person is already back. */
const LATE_MS = 2000;

const get = (key: string) => {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
};
const put = (key: string, value: string) => {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    // Private mode or full storage: the choice holds until the app closes.
  }
};

/** A choice for this phone, like Dark mode. On by default. */
export const alertsOn = () => get(KEY) !== "off";
export function setAlertsOn(on: boolean): void {
  put(KEY, on ? "on" : "off");
  if (on) testAlert();
  else {
    stopAlarm();
    for (const id of [...running.keys()]) clearAlerts(id);
  }
}

/** FB-094: silence the timer sounds on this phone. The vibration stays. Off by default. */
export const soundMuted = () => get(MUTE_KEY) === "on";
/** Stops the chimes already booked, or books them again when the sound comes back. */
export function setSoundMuted(muted: boolean): void {
  put(MUTE_KEY, muted ? "on" : "off");
  if (muted) {
    stopAlarm();
    for (const r of running.values()) {
      r.chimes.forEach((c) => c.stop());
      r.chimes.clear();
    }
  } else rebook();
}

let ctx: AudioContext | undefined;

/** Browsers only allow sound after a tap, so call this from one. */
export function unlockSound(): void {
  if (!alertsOn()) return;
  unlockAlarm();
  if (!globalThis.AudioContext) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
  } catch {
    // No sound on this phone: the vibration and the timer on screen still work.
  }
}

/** The finish moment's sounds: a tap up for the hop, two notes for a step, a run up for a treat, a fanfare for a crown. */
const CHEERS = {
  hop: { notes: [[0, 660]], buzz: [20] },
  step: { notes: [[0, 659], [0.11, 880]], buzz: [60] },
  treat: { notes: [[0, 523], [0.11, 659], [0.22, 784], [0.33, 1047]], buzz: [60, 60, 140] },
  crown: { notes: [[0, 523], [0.13, 659], [0.26, 784], [0.39, 1047], [0.52, 784], [0.65, 1047]], buzz: [80, 60, 80, 60, 260] },
} as const;
export type Cheer = keyof typeof CHEERS;
const CHEER_MS = 3000;
let cheerUntil = 0;

/** Plays right away, softer than a timer, and follows the same switch. Call unlockSound() from the tap that leads here. */
export function cheer(kind: Cheer): void {
  if (!alertsOn() || !visible()) return;
  unlockSound();
  cheerUntil = Date.now() + CHEER_MS;
  if (ctx) strike(ctx.currentTime, CHEERS[kind].notes, 0.3);
  globalThis.navigator?.vibrate?.([...CHEERS[kind].buzz]);
  setTimeout(restIfIdle, CHEER_MS);
}

type Chime = { start: number; stop: () => void };

function chimeIn(seconds: number, soft = false): Chime | null {
  if (!ctx || soundMuted()) return null;
  const start = ctx.currentTime + Math.max(0, seconds);
  const notes = strike(start, soft ? SOFT_NOTES : NOTES, 0.9);
  return { start, stop: () => notes.forEach((o) => o.stop()) };
}

function strike(start: number, notes: readonly (readonly [number, number])[], loud: number): OscillatorNode[] {
  return notes.map(([after, pitch]) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    const at = start + after;
    osc.type = "triangle";
    osc.frequency.value = pitch;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(loud, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.4);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(at);
    osc.stop(at + 0.45);
    return osc;
  });
}

const visible = () => globalThis.document?.visibilityState !== "hidden";
const vibrate = (soft = false) => void globalThis.navigator?.vibrate?.(soft ? SOFT_VIBRATION : VIBRATION);

/** Lets the person hear and feel what they turned on. */
function testAlert(): void {
  unlockSound();
  chimeIn(0);
  vibrate();
  restIfIdle();
}

type Running = { moments: Moment[]; keepAwake: boolean; timers: ReturnType<typeof setTimeout>[]; chimes: Map<Moment, Chime> };
/** By timer ("rest", "walk"), outside the screens: a walk goes on while the person looks at another page. */
const running = new Map<string, Running>();

/** Replaces the alerts of one timer. Moments that already passed are left out. */
export function setAlerts(id: string, moments: Moment[], keepAwake = false): void {
  clearAlerts(id);
  const ahead = moments.filter((m) => m.at > Date.now());
  if (!alertsOn() || ahead.length === 0) return;
  unlockSound();
  const r: Running = { moments: ahead, keepAwake, timers: [], chimes: new Map() };
  running.set(id, r);
  book(id, r);
  void updateWakeLock();
}

export function clearAlerts(id: string): void {
  const r = running.get(id);
  if (!r) return;
  stopAlarm();
  unbook(r);
  running.delete(id);
  void updateWakeLock();
  restIfIdle();
}

function book(id: string, r: Running): void {
  for (const m of r.moments) {
    const wait = m.at - Date.now();
    const chime = chimeIn(wait / 1000, m.soft);
    if (chime) r.chimes.set(m, chime);
    r.timers.push(setTimeout(() => fire(id, r, m), wait));
  }
}

function unbook(r: Running): void {
  r.timers.forEach(clearTimeout);
  r.timers = [];
  r.chimes.forEach((c) => c.stop());
  r.chimes.clear();
}

function fire(id: string, r: Running, m: Moment): void {
  const late = Date.now() - m.at > LATE_MS;
  const chime = r.chimes.get(m);
  r.chimes.delete(m);
  if (!visible() && m.soft) chime?.stop();
  else if (!visible()) {
    // Even a bit late, it's still worth calling the person back.
    chime?.stop();
    if (!soundMuted()) {
      void ringAlarm().then((rang) => {
        if (!rang) chimeIn(0);
      });
    }
    void notify(id, m);
  } else {
    // The audio clock stood still for a while (a phone call, a sleeping phone): play now, not later.
    if (chime && ctx && chime.start - ctx.currentTime > 0.5) {
      chime.stop();
      if (!late && ctx.state === "running") chimeIn(0, m.soft);
    }
    if (!late) vibrate(m.soft);
  }
  r.moments = r.moments.filter((x) => x !== m);
  if (r.moments.length === 0) {
    running.delete(id);
    void updateWakeLock();
    restIfIdle();
  }
}

/** An idle audio context costs battery. The wait lets the last chime finish. */
function restIfIdle(): void {
  setTimeout(() => {
    if (running.size === 0 && Date.now() >= cheerUntil && ctx?.state === "running") void ctx.suspend().catch(() => {});
  }, 1500);
}

const tag = (id: string) => `timer-${id}`;

async function notify(id: string, m: Moment): Promise<void> {
  try {
    if (Notification.permission !== "granted") return;
    const reg = await navigator.serviceWorker.ready;
    const options = { body: m.body, tag: tag(id), renotify: true, requireInteraction: true, vibrate: VIBRATION, icon: "/icons/icon-192.png", badge: "/icons/icon-192.png", data: { url: m.url, stay: true } };
    await reg.showNotification(m.title, options);
  } catch {
    // Not supported here: the chime is all there is.
  }
}

/** Back in the app: the notifications did their job. */
async function closeNotifications(): Promise<void> {
  try {
    if (Notification.permission !== "granted") return;
    const reg = await navigator.serviceWorker.ready;
    for (const n of await reg.getNotifications()) if (n.tag.startsWith(tag(""))) n.close();
  } catch {
    // Not supported here, so there are none.
  }
}

let lock: WakeLockSentinel | undefined;

/** Keeps the screen on during a rest, which is short: a dark screen would swallow the vibration. */
async function updateWakeLock(): Promise<void> {
  const wanted = () => visible() && [...running.values()].some((r) => r.keepAwake);
  try {
    if (!wanted()) {
      const old = lock;
      lock = undefined;
      await old?.release();
    } else if (!lock || lock.released) {
      const got = await navigator.wakeLock?.request("screen");
      if (!got) return;
      // The rest may have ended, or another request may have won, while this one was pending.
      if (!wanted() || (lock && !lock.released)) await got.release();
      else lock = got;
    }
  } catch {
    // Battery saver or no support: the screen goes dark as usual.
  }
}

/** The phone may have slept, or the sound was still locked: book everything again by the real clock. */
function rebook(): void {
  for (const [id, r] of [...running]) {
    unbook(r);
    r.moments = r.moments.filter((m) => m.at > Date.now());
    if (r.moments.length) book(id, r);
    else running.delete(id);
  }
}

globalThis.document?.addEventListener("visibilitychange", () => {
  if (visible()) {
    stopAlarm();
    if (running.size) unlockSound();
    rebook();
    restIfIdle();
    void closeNotifications();
  }
  void updateWakeLock();
});

// After a reload mid-walk the sound is locked until the first tap.
globalThis.document?.addEventListener("click", () => {
  if (running.size === 0 || ctx?.state === "running") return;
  unlockSound();
  rebook();
});

/** Whether to offer alerts for when the app isn't on screen: once, until answered. */
export const canAskAway = () =>
  alertsOn() && get(ASKED_KEY) === null && "Notification" in globalThis && Notification.permission === "default" && !!globalThis.navigator?.serviceWorker;

export async function answerAway(yes: boolean): Promise<void> {
  put(ASKED_KEY, "1");
  if (!yes) return;
  try {
    await Notification.requestPermission();
  } catch {
    // Same as a no.
  }
}
