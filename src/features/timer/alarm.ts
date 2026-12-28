// FB-069: the sound for when the app is off screen. It is longer than 5 seconds on purpose: Chrome on Android then asks
// for full audio focus, which pauses the music or video of the app in front. Shorter sounds only turn it down.
// Made here, not shipped as a file, so there is nothing to download.

export const ALARM_SECONDS = 8;
const RATE = 22050;

/** Two beeps a second, as a WAV file. */
function wav(): Blob {
  const samples = ALARM_SECONDS * RATE;
  const data = new DataView(new ArrayBuffer(44 + samples * 2));
  const text = (at: number, s: string) => [...s].forEach((c, i) => data.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  data.setUint32(4, 36 + samples * 2, true);
  text(8, "WAVEfmt ");
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true); // PCM
  data.setUint16(22, 1, true); // mono
  data.setUint32(24, RATE, true);
  data.setUint32(28, RATE * 2, true);
  data.setUint16(32, 2, true);
  data.setUint16(34, 16, true);
  text(36, "data");
  data.setUint32(40, samples * 2, true);
  for (let i = 0; i < samples; i++) {
    const t = (i / RATE) % 1;
    const pitch = t < 0.2 ? 880 : t >= 0.25 && t < 0.55 ? 1318.5 : 0;
    data.setInt16(44 + i * 2, pitch ? Math.sin((2 * Math.PI * pitch * i) / RATE) * 0x6000 : 0, true);
  }
  return new Blob([data], { type: "audio/wav" });
}

let el: HTMLAudioElement | undefined;
let primed = false;

/** Call from a tap: a muted play lets the alarm start later, when nobody is touching the app. Muted takes no focus. */
export function unlockAlarm(): void {
  if (primed || !globalThis.Audio) return;
  try {
    const a = (el ??= new Audio(URL.createObjectURL(wav())));
    a.muted = true;
    void Promise.resolve(a.play())
      .then(() => {
        primed = true;
        // It may have started ringing for real in the meantime.
        if (!a.muted) return;
        a.pause();
        a.currentTime = 0;
      })
      .catch(() => {});
  } catch {
    // No audio element here: the chime is what's left.
  }
}

/** False when the phone won't play it. */
export async function ringAlarm(): Promise<boolean> {
  if (!el) return false;
  try {
    el.muted = false;
    el.currentTime = 0;
    await el.play();
    return true;
  } catch {
    return false;
  }
}

export function stopAlarm(): void {
  if (el && !el.paused) el.pause();
}
