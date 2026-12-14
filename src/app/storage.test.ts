import { describe, expect, test, vi } from "vitest";
import { requestPersistentStorage } from "./storage";

const storage = (persisted: boolean | Error, persist: boolean | Error) => ({
  persisted: vi.fn(() => (persisted instanceof Error ? Promise.reject(persisted) : Promise.resolve(persisted))),
  persist: vi.fn(() => (persist instanceof Error ? Promise.reject(persist) : Promise.resolve(persist))),
});

describe("requestPersistentStorage", () => {
  test("asks when storage is not persistent yet", async () => {
    const s = storage(false, true);
    expect(await requestPersistentStorage(s)).toBe(true);
    expect(s.persist).toHaveBeenCalledOnce();
  });

  test("does not ask again when already persistent", async () => {
    const s = storage(true, true);
    expect(await requestPersistentStorage(s)).toBe(true);
    expect(s.persist).not.toHaveBeenCalled();
  });

  test("a refusal is fine", async () => {
    await expect(requestPersistentStorage(storage(false, false))).resolves.toBe(false);
  });

  test("an error is swallowed", async () => {
    await expect(requestPersistentStorage(storage(false, new Error("nope")))).resolves.toBe(false);
    await expect(requestPersistentStorage(storage(new Error("nope"), true))).resolves.toBe(false);
  });

  test("no support is fine", async () => {
    await expect(requestPersistentStorage(undefined)).resolves.toBe(false);
    await expect(requestPersistentStorage({} as never)).resolves.toBe(false);
  });
});
