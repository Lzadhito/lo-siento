import { describe, expect, test } from "vitest";
import { formatHour, pushSupported, REMIND_HOURS, urlBase64ToBytes } from "./push";

describe("push helpers (FB-007, FB-008)", () => {
  test("url-safe base64 to bytes", () => {
    expect([...urlBase64ToBytes("AQID_-8")]).toEqual([1, 2, 3, 255, 239]);
  });
  test("reminder hours stay in the daytime (Jakarta)", () => {
    expect(REMIND_HOURS[0]).toBe(5);
    expect(REMIND_HOURS.at(-1)).toBe(21);
    expect(formatHour(7)).toBe("07:00");
  });
  test("support needs service worker, PushManager and Notification", () => {
    expect(pushSupported({} as never)).toBe(false);
    expect(pushSupported({ navigator: { serviceWorker: {} } as never, PushManager: {}, Notification: {} } as never)).toBe(true);
    expect(pushSupported({ navigator: { serviceWorker: {} } as never, Notification: {} } as never)).toBe(false);
  });
});
