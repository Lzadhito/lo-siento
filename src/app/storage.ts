/**
 * Ask the browser not to evict our IndexedDB data (Safari may drop it for unused installed apps).
 * Best effort: refusal, errors, or missing API are all fine; the app keeps working.
 */
export async function requestPersistence(
  storage: Pick<StorageManager, 'persist'> | undefined = typeof navigator === 'undefined' ? undefined : navigator.storage,
): Promise<boolean> {
  try {
    if (!storage?.persist) return false;
    return await storage.persist();
  } catch {
    return false;
  }
}
