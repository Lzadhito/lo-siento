import { describe, expect, test } from "vitest";
import { deleteAccount, type DeleteAccountServer } from "./deleteAccount";

function fake(files: string[], over: Partial<DeleteAccountServer> = {}) {
  const log: string[] = [];
  const server: DeleteAccountServer = {
    photos: async (id) => files.filter((f) => f.startsWith(`${id}/`)).slice(0, 2),
    removePhotos: async (paths) => {
      for (const p of paths) files.splice(files.indexOf(p), 1);
      log.push("photos");
    },
    deleteRows: async (id) => void log.push(`rows ${id}`),
    deleteUser: async (id) => void log.push(`user ${id}`),
    ...over,
  };
  return { server, log, files };
}

describe("deleteAccount", () => {
  test("removes every page of photos, then rows, then the login; other people's photos stay", async () => {
    const f = fake(["a/1", "a/2", "a/x/3", "b/1"]);
    await deleteAccount(f.server, "a");
    expect(f.files).toEqual(["b/1"]);
    expect(f.log).toEqual(["photos", "photos", "rows a", "user a"]);
  });

  test("when rows can't be deleted the login stays, so it can be tried again", async () => {
    const f = fake([], { deleteRows: async () => Promise.reject(new Error("down")) });
    await expect(deleteAccount(f.server, "a")).rejects.toThrow("down");
    expect(f.log).toEqual([]);
  });

  test("never removes a photo outside the person's own folder", async () => {
    const f = fake([], { photos: async () => ["b/1"] });
    await expect(deleteAccount(f.server, "a")).rejects.toThrow("someone else");
    expect(f.log).toEqual([]);
  });
});
