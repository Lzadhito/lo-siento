// "Delete my account", kept apart from Deno so it can be tested.
export type DeleteAccountServer = {
  /** Up to one page of file paths under `<user id>/`, in any folder. Empty when none are left. */
  photos(userId: string): Promise<string[]>;
  removePhotos(paths: string[]): Promise<void>;
  /** All rows in one transaction (delete_account_rows). */
  deleteRows(userId: string): Promise<void>;
  /** The login itself. */
  deleteUser(userId: string): Promise<void>;
};

const MAX_PAGES = 100;

/**
 * Photos, then rows, then the login. The login goes last: if a step fails the person can still sign in and
 * try again, and every step is safe to repeat. `userId` must come from the verified login, never from the request.
 */
export async function deleteAccount(server: DeleteAccountServer, userId: string): Promise<void> {
  for (let page = 0; ; page++) {
    const paths = await server.photos(userId);
    if (paths.length === 0) break;
    if (page >= MAX_PAGES) throw new Error("photos are not going away");
    if (paths.some((p) => !p.startsWith(`${userId}/`))) throw new Error("photo of someone else");
    await server.removePhotos(paths);
  }
  await server.deleteRows(userId);
  await server.deleteUser(userId);
}
