type StorageLike = Pick<StorageManager, "persist" | "persisted">;

/**
 * Asks the browser to keep this app's data (Dexie) when the phone runs low on space.
 * Asked once: if storage is already persistent, nothing happens. A refusal, an error or no support is fine:
 * the app works the same, the data is just less protected from cleanup.
 */
export async function requestPersistentStorage(
  storage: StorageLike | undefined = globalThis.navigator?.storage,
): Promise<boolean> {
  try {
    if (!storage?.persist || !storage.persisted) return false;
    if (await storage.persisted()) return true;
    return await storage.persist();
  } catch {
    return false;
  }
}
