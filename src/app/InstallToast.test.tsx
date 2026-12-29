import { fireEvent, render } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { describe, expect, test, vi } from "vitest";
import { InstallToast } from "./InstallToast";
import {
  createInstallPrompt,
  INSTALL_DISMISSED_KEY,
  isIosSafari,
  type InstallEnv,
} from "./install";

const IOS_SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const IOS_CHROME = IOS_SAFARI.replace("Version/17.0", "CriOS/120.0");
const ANDROID =
  "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36";

function setup(over: Partial<InstallEnv> = {}) {
  const target = new EventTarget();
  const store = new Map<string, string>();
  const storage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  };
  const prompt = createInstallPrompt({
    target,
    storage,
    userAgent: ANDROID,
    standalone: false,
    ...over,
  });
  const u = render(() => <InstallToast prompt={prompt} />);
  const fireInstallEvent = () => {
    const e = Object.assign(
      new Event("beforeinstallprompt", { cancelable: true }),
      {
        prompt: vi.fn(() => Promise.resolve()),
        userChoice: Promise.resolve({ outcome: "accepted" as const }),
      },
    );
    target.dispatchEvent(e);
    flush();
    return e;
  };
  return { u, target, store, fireInstallEvent };
}

describe("install toast", () => {
  test("detects iOS Safari only", () => {
    expect(isIosSafari(IOS_SAFARI)).toBe(true);
    expect(isIosSafari(IOS_CHROME)).toBe(false);
    expect(isIosSafari(ANDROID)).toBe(false);
  });

  test("hidden until the browser says the app is installable", () => {
    const { u } = setup();
    expect(u.queryByRole("status")).toBeNull();
  });

  test("install button opens the browser dialog, then hides for good", async () => {
    const { u, store, fireInstallEvent } = setup();
    const e = fireInstallEvent();
    expect(e.defaultPrevented).toBe(true);
    fireEvent.click(u.getByRole("button", { name: "Install" }));
    await vi.waitFor(() => expect(store.get(INSTALL_DISMISSED_KEY)).toBe("1"));
    flush();
    expect(e.prompt).toHaveBeenCalled();
    expect(u.queryByRole("status")).toBeNull();
  });

  test("Not now hides it and remembers", () => {
    const { u, store, fireInstallEvent } = setup();
    fireInstallEvent();
    fireEvent.click(u.getByRole("button", { name: "Not now" }));
    flush();
    expect(u.queryByRole("status")).toBeNull();
    expect(store.get(INSTALL_DISMISSED_KEY)).toBe("1");
  });

  test("iOS Safari shows the add-to-home-screen steps", () => {
    const { u } = setup({ userAgent: IOS_SAFARI });
    expect(u.getByText("Add to Home Screen")).toBeTruthy();
    fireEvent.click(u.getByRole("button", { name: "Got it" }));
    flush();
    expect(u.queryByRole("status")).toBeNull();
  });

  test("never shown when already installed", () => {
    const { u, fireInstallEvent } = setup({ standalone: true });
    fireInstallEvent();
    expect(u.queryByRole("status")).toBeNull();
  });

  test("a dismissal from an earlier visit stays", () => {
    const store = { getItem: () => "1", setItem: () => {} };
    const { u, fireInstallEvent } = setup({ storage: store });
    fireInstallEvent();
    expect(u.queryByRole("status")).toBeNull();
  });
});
